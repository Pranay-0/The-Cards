port module Main exposing (main)

import Browser
import Html exposing (Html, button, div, footer, h1, h2, h3, header, img, label, li, main_, nav, option, p, section, select, span, text, ul)
import Html.Attributes exposing (alt, class, disabled, selected, src, title, value)
import Html.Events exposing (onClick, onInput)
import Json.Decode as Decode
import Json.Encode as Encode
import Random
import Task
import Time


type Rarity
    = Common
    | Uncommon
    | Rare
    | Epic
    | Legendary


type alias Stats =
    { health : Int
    , attack : Int
    , defense : Int
    }


type alias CardTemplate =
    { name : String
    , rarity : Rarity
    , stats : Stats
    , artUrl : Maybe String
    }


type alias Card =
    { id : String
    , name : String
    , rarity : Rarity
    , stats : Stats
    , artUrl : Maybe String
    }


type Tab
    = CardsTab
    | TradingTab
    | BattleTab


type alias Device =
    { id : String
    , name : String
    }


type alias ConnectionUpdate =
    { deviceId : String
    , name : String
    , connected : Bool
    , status : String
    }


type alias Model =
    { cardCatalog : List CardTemplate
    , catalogError : String
    , collection : List Card
    , tokens : Int
    , lastDrawTime : Int
    , currentTime : Int
    , nextCardId : Int
    , drawPending : Bool
    , lastDrawn : List Card
    , discoveredDevices : List Device
    , connectedDevice : Maybe Device
    , connectionStatus : String
    , advertisingStatus : String
    , scanning : Bool
    , pendingTradeId : Maybe String
    , log : List String
    , activeTab : Tab
    , rarityFilter : Maybe Rarity
    , sortOrder : String
    , selectedCardId : Maybe String
    }


drawCooldownMs : Int
drawCooldownMs =
    60 * 60 * 1000


cardsPerDraw : Int
cardsPerDraw =
    5


tokensForDraw : Int
tokensForDraw =
    10


init : Encode.Value -> ( Model, Cmd Msg )
init flags =
    ( decodeSavedState flags
    , Cmd.batch
        [ Task.perform ClockInitialized Time.now
        , startAdvertising ()
        ]
    )


cardPool : List CardTemplate
cardPool =
    [ CardTemplate "Ember Whelp" Common (Stats 20 5 3) Nothing
    , CardTemplate "River Sprite" Common (Stats 18 4 4) Nothing
    , CardTemplate "Stone Guard" Uncommon (Stats 30 6 8) Nothing
    , CardTemplate "Wind Dancer" Uncommon (Stats 22 8 5) Nothing
    , CardTemplate "Frost Warden" Rare (Stats 40 12 10) Nothing
    , CardTemplate "Shadow Blade" Rare (Stats 35 15 7) Nothing
    , CardTemplate "Storm Titan" Epic (Stats 55 20 15) Nothing
    , CardTemplate "Void Reaper" Epic (Stats 50 25 12) Nothing
    , CardTemplate "Celestial Dragon" Legendary (Stats 80 35 25) Nothing
    , CardTemplate "Eternal Phoenix" Legendary (Stats 75 40 20) Nothing
    ]


rarityWeight : Rarity -> Int
rarityWeight rarity =
    case rarity of
        Common ->
            50

        Uncommon ->
            27

        Rare ->
            15

        Epic ->
            6

        Legendary ->
            2


cardGenerator : List CardTemplate -> Random.Generator CardTemplate
cardGenerator catalog =
    case catalog of
        [] ->
            Random.constant (List.head cardPool |> Maybe.withDefault (CardTemplate "Unknown" Common (Stats 1 1 1) Nothing))

        first :: rest ->
            let
                templateWeight template =
                    toFloat (rarityWeight template.rarity)
                        / toFloat
                            (max 1
                                (List.length (List.filter (\candidate -> candidate.rarity == template.rarity) catalog))
                            )
            in
            Random.weighted
                ( templateWeight first, first )
                (List.map (\template -> ( templateWeight template, template )) rest)


tokensForRarity : Rarity -> Int
tokensForRarity rarity =
    case rarity of
        Common ->
            1

        Uncommon ->
            2

        Rare ->
            4

        Epic ->
            8

        Legendary ->
            15


type Msg
    = RequestDraw
    | GotCards (List CardTemplate)
    | DiscardCard String
    | Tick Time.Posix
    | ClockInitialized Time.Posix
    | ScanDevices
    | ScanUpdated Decode.Value
    | DeviceFound Decode.Value
    | ConnectToDevice String
    | ConnectionUpdated Decode.Value
    | StartAdvertising
    | AdvertisingUpdated Decode.Value
    | OfferCard String
    | TradeUpdated Decode.Value
    | DataReceived Decode.Value
    | StateLoaded Decode.Value
    | ChangeTab Tab
    | SetRarityFilter String
    | SetSortOrder String
    | SelectCard String
    | CloseCardDetails


remainingCooldownMs : Model -> Int
remainingCooldownMs model =
    if model.lastDrawTime <= 0 then
        0

    else
        min drawCooldownMs (max 0 (drawCooldownMs - (model.currentTime - model.lastDrawTime)))


canDraw : Model -> Bool
canDraw model =
    model.currentTime > 0
        && not model.drawPending
        && (remainingCooldownMs model == 0 || model.tokens >= tokensForDraw)


update : Msg -> Model -> ( Model, Cmd Msg )
update msg model =
    case msg of
        RequestDraw ->
            if canDraw model then
                ( { model | drawPending = True }
                , Random.generate GotCards (Random.list cardsPerDraw (cardGenerator model.cardCatalog))
                )

            else
                ( model, Cmd.none )

        GotCards generated ->
            let
                cards =
                    List.indexedMap
                        (\index template ->
                            { id = "card-" ++ String.fromInt model.currentTime ++ "-" ++ String.fromInt (model.nextCardId + index)
                            , name = template.name
                            , rarity = template.rarity
                            , stats = template.stats
                            , artUrl = template.artUrl
                            }
                        )
                        generated

                usedToken =
                    remainingCooldownMs model > 0

                newModel =
                    { model
                        | collection = cards ++ model.collection
                        , lastDrawn = cards
                        , lastDrawTime = model.currentTime
                        , nextCardId = model.nextCardId + List.length cards
                        , drawPending = False
                        , tokens =
                            if usedToken then
                                model.tokens - tokensForDraw

                            else
                                model.tokens
                    }
            in
            ( newModel, saveState (encodeState newModel) )

        DiscardCard cardId ->
            let
                discarded =
                    List.filter (\card -> card.id == cardId) model.collection
                        |> List.head

                tokensGained =
                    discarded
                        |> Maybe.map (.rarity >> tokensForRarity)
                        |> Maybe.withDefault 0

                newModel =
                    { model
                        | collection = List.filter (\card -> card.id /= cardId) model.collection
                        , lastDrawn = List.filter (\card -> card.id /= cardId) model.lastDrawn
                        , tokens = model.tokens + tokensGained
                        , selectedCardId =
                            if model.selectedCardId == Just cardId then
                                Nothing

                            else
                                model.selectedCardId
                    }
            in
            ( newModel, saveState (encodeState newModel) )

        Tick time ->
            ( { model | currentTime = Time.posixToMillis time }, Cmd.none )

        ClockInitialized time ->
            ( { model | currentTime = Time.posixToMillis time }, Cmd.none )

        ScanDevices ->
            ( { model | scanning = True, log = "Searching for nearby players..." :: model.log }
            , scanDevices ()
            )

        ScanUpdated value ->
            case Decode.decodeValue (Decode.field "status" Decode.string) value of
                Ok status ->
                    ( { model
                        | scanning = False
                        , log =
                            if status == "Search complete" then
                                model.log

                            else
                                status :: model.log
                      }
                    , Cmd.none
                    )

                Err _ ->
                    ( { model | scanning = False }, Cmd.none )

        DeviceFound value ->
            case Decode.decodeValue deviceDecoder value of
                Ok device ->
                    let
                        withoutExisting =
                            List.filter (\found -> found.id /= device.id) model.discoveredDevices
                    in
                    ( { model | discoveredDevices = withoutExisting ++ [ device ] }, Cmd.none )

                Err _ ->
                    ( model, Cmd.none )

        ConnectToDevice deviceId ->
            let
                device =
                    List.filter (\found -> found.id == deviceId) model.discoveredDevices
                        |> List.head
            in
            case device of
                Just found ->
                    ( { model
                        | connectedDevice = Nothing
                        , connectionStatus = "Connecting..."
                        , log = ("Connecting to " ++ found.name ++ "...") :: model.log
                      }
                    , connectDevice deviceId
                    )

                Nothing ->
                    ( model, Cmd.none )

        ConnectionUpdated value ->
            case Decode.decodeValue connectionDecoder value of
                Ok connection ->
                    let
                        connected =
                            if connection.connected then
                                Just (Device connection.deviceId connection.name)

                            else
                                Nothing
                    in
                    ( { model
                        | connectedDevice = connected
                        , connectionStatus = connection.status
                        , pendingTradeId =
                            if connection.connected then
                                model.pendingTradeId

                            else
                                Nothing
                        , log = connection.status :: model.log
                      }
                    , Cmd.none
                    )

                Err _ ->
                    ( model, Cmd.none )

        StartAdvertising ->
            ( { model | advertisingStatus = "Starting broadcast..." }, startAdvertising () )

        AdvertisingUpdated value ->
            case Decode.decodeValue (Decode.field "status" Decode.string) value of
                Ok status ->
                    ( { model
                        | advertisingStatus = status
                        , log =
                            if status == "Advertising" then
                                "Bluetooth trading is ready." :: model.log

                            else
                                model.log
                      }
                    , Cmd.none
                    )

                Err _ ->
                    ( model, Cmd.none )

        OfferCard cardId ->
            case ( model.connectedDevice, model.pendingTradeId, List.filter (\card -> card.id == cardId) model.collection |> List.head ) of
                ( Just _, Nothing, Just card ) ->
                    ( { model | pendingTradeId = Just cardId, log = ("Sending " ++ card.name ++ "...") :: model.log }
                    , sendTradeData (encodeTradeCard card)
                    )

                _ ->
                    ( model, Cmd.none )

        TradeUpdated value ->
            case Decode.decodeValue tradeResultDecoder value of
                Ok ( cardId, succeeded, status ) ->
                    let
                        newModel =
                            if succeeded then
                                { model
                                    | collection = List.filter (\card -> card.id /= cardId) model.collection
                                    , lastDrawn = List.filter (\card -> card.id /= cardId) model.lastDrawn
                                    , pendingTradeId = Nothing
                                    , log = status :: model.log
                                    , selectedCardId =
                                        if model.selectedCardId == Just cardId then
                                            Nothing

                                        else
                                            model.selectedCardId
                                }

                            else
                                { model | pendingTradeId = Nothing, log = status :: model.log }
                    in
                    ( newModel
                    , if succeeded then
                        saveState (encodeState newModel)

                      else
                        Cmd.none
                    )

                Err _ ->
                    ( model, Cmd.none )

        DataReceived value ->
            case Decode.decodeValue tradeCardDecoder value of
                Ok card ->
                    if List.any (\owned -> owned.id == card.id) model.collection then
                        ( { model | log = ("Duplicate card transfer ignored: " ++ card.name) :: model.log }, Cmd.none )

                    else
                        let
                            newModel =
                                { model
                                    | collection = card :: model.collection
                                    , log = ("Received " ++ card.name) :: model.log
                                }
                        in
                        ( newModel, saveState (encodeState newModel) )

                Err _ ->
                    ( { model | log = "A nearby device sent an unreadable card; it was ignored." :: model.log }, Cmd.none )

        StateLoaded value ->
            let
                saved =
                    decodeSavedState value
            in
            ( { model
                | collection = saved.collection
                , tokens = saved.tokens
                , lastDrawTime = saved.lastDrawTime
                , nextCardId = max saved.nextCardId (List.length saved.collection)
              }
            , Cmd.none
            )

        ChangeTab tab ->
            ( { model | activeTab = tab, selectedCardId = Nothing }, Cmd.none )

        SetRarityFilter filter ->
            ( { model
                | rarityFilter =
                    case filter of
                        "Common" ->
                            Just Common

                        "Uncommon" ->
                            Just Uncommon

                        "Rare" ->
                            Just Rare

                        "Epic" ->
                            Just Epic

                        "Legendary" ->
                            Just Legendary

                        _ ->
                            Nothing
              }
            , Cmd.none
            )

        SetSortOrder order ->
            ( { model | sortOrder = order }, Cmd.none )

        SelectCard cardId ->
            ( { model | selectedCardId = Just cardId }, Cmd.none )

        CloseCardDetails ->
            ( { model | selectedCardId = Nothing }, Cmd.none )


rarityToString : Rarity -> String
rarityToString rarity =
    case rarity of
        Common ->
            "Common"

        Uncommon ->
            "Uncommon"

        Rare ->
            "Rare"

        Epic ->
            "Epic"

        Legendary ->
            "Legendary"


rarityCode : Rarity -> Int
rarityCode rarity =
    case rarity of
        Common ->
            0

        Uncommon ->
            1

        Rare ->
            2

        Epic ->
            3

        Legendary ->
            4


rarityFromCode : Int -> Rarity
rarityFromCode code =
    case code of
        1 ->
            Uncommon

        2 ->
            Rare

        3 ->
            Epic

        4 ->
            Legendary

        _ ->
            Common


rarityFromString : String -> Rarity
rarityFromString value =
    case value of
        "Uncommon" ->
            Uncommon

        "Rare" ->
            Rare

        "Epic" ->
            Epic

        "Legendary" ->
            Legendary

        _ ->
            Common


rarityDecoder : Decode.Decoder Rarity
rarityDecoder =
    Decode.string
        |> Decode.andThen
            (\value ->
                case value of
                    "Common" ->
                        Decode.succeed Common

                    "Uncommon" ->
                        Decode.succeed Uncommon

                    "Rare" ->
                        Decode.succeed Rare

                    "Epic" ->
                        Decode.succeed Epic

                    "Legendary" ->
                        Decode.succeed Legendary

                    _ ->
                        Decode.fail ("Unknown card rarity: " ++ value)
            )


encodeStats : Stats -> Encode.Value
encodeStats stats =
    Encode.object
        [ ( "health", Encode.int stats.health )
        , ( "attack", Encode.int stats.attack )
        , ( "defense", Encode.int stats.defense )
        ]


statsDecoder : Decode.Decoder Stats
statsDecoder =
    Decode.map3 Stats
        (Decode.field "health" Decode.int)
        (Decode.field "attack" Decode.int)
        (Decode.field "defense" Decode.int)


encodeCard : Card -> Encode.Value
encodeCard card =
    Encode.object
        [ ( "id", Encode.string card.id )
        , ( "name", Encode.string card.name )
        , ( "rarity", Encode.string (rarityToString card.rarity) )
        , ( "stats", encodeStats card.stats )
        , ( "artUrl", card.artUrl |> Maybe.map Encode.string |> Maybe.withDefault Encode.null )
        ]


cardDecoder : Decode.Decoder Card
cardDecoder =
    Decode.map5 Card
        (Decode.field "id" Decode.string)
        (Decode.field "name" Decode.string)
        (Decode.field "rarity" Decode.string |> Decode.map rarityFromString)
        (Decode.field "stats" statsDecoder)
        (Decode.oneOf
            [ Decode.field "artUrl" (Decode.nullable Decode.string)
            , Decode.succeed Nothing
            ]
        )


cardTemplateDecoder : Decode.Decoder CardTemplate
cardTemplateDecoder =
    Decode.map4 CardTemplate
        (Decode.field "name" Decode.string)
        (Decode.field "rarity" rarityDecoder)
        (Decode.map3 Stats
            (Decode.field "health" Decode.int)
            (Decode.field "attack" Decode.int)
            (Decode.field "defense" Decode.int)
        )
        (Decode.oneOf
            [ Decode.field "artUrl" (Decode.nullable Decode.string)
            , Decode.succeed Nothing
            ]
        )


encodeTradeCard : Card -> Encode.Value
encodeTradeCard card =
    Encode.object
        [ ( "i", Encode.string card.id )
        , ( "n", Encode.string card.name )
        , ( "r", Encode.int (rarityCode card.rarity) )
        , ( "h", Encode.int card.stats.health )
        , ( "a", Encode.int card.stats.attack )
        , ( "d", Encode.int card.stats.defense )
        , ( "u", card.artUrl |> Maybe.map Encode.string |> Maybe.withDefault Encode.null )
        ]


tradeCardDecoder : Decode.Decoder Card
tradeCardDecoder =
    Decode.map5 Card
        (Decode.field "i" Decode.string)
        (Decode.field "n" Decode.string)
        (Decode.field "r" Decode.int |> Decode.map rarityFromCode)
        (Decode.map3 Stats
            (Decode.field "h" Decode.int)
            (Decode.field "a" Decode.int)
            (Decode.field "d" Decode.int)
        )
        (Decode.oneOf
            [ Decode.field "u" (Decode.nullable Decode.string)
            , Decode.succeed Nothing
            ]
        )


deviceDecoder : Decode.Decoder Device
deviceDecoder =
    Decode.map2 Device
        (Decode.field "id" Decode.string)
        (Decode.field "name" Decode.string)


connectionDecoder : Decode.Decoder ConnectionUpdate
connectionDecoder =
    Decode.map4 ConnectionUpdate
        (Decode.field "deviceId" Decode.string)
        (Decode.field "name" Decode.string)
        (Decode.field "connected" Decode.bool)
        (Decode.field "status" Decode.string)


tradeResultDecoder : Decode.Decoder ( String, Bool, String )
tradeResultDecoder =
    Decode.map3 (\cardId success status -> ( cardId, success, status ))
        (Decode.field "id" Decode.string)
        (Decode.field "success" Decode.bool)
        (Decode.field "status" Decode.string)


encodeState : Model -> Encode.Value
encodeState model =
    Encode.object
        [ ( "collection", Encode.list encodeCard model.collection )
        , ( "tokens", Encode.int model.tokens )
        , ( "lastDrawTime", Encode.int model.lastDrawTime )
        , ( "nextCardId", Encode.int model.nextCardId )
        ]


decodeSavedState : Decode.Value -> Model
decodeSavedState value =
    let
        catalogResult =
            Decode.decodeValue (Decode.field "cardCatalog" (Decode.list cardTemplateDecoder)) value

        catalogErrorFromFlags =
            Decode.decodeValue (Decode.field "catalogError" Decode.string) value
                |> Result.toMaybe

        ( catalog, catalogError ) =
            case catalogResult of
                Ok [] ->
                    ( cardPool
                    , "The card catalog is empty; using the built-in cards."
                    )

                Ok templates ->
                    ( templates, "" )

                Err _ ->
                    ( cardPool
                    , catalogErrorFromFlags
                        |> Maybe.map (\message -> "Could not load www/cards.json: " ++ message ++ ". Using the built-in cards.")
                        |> Maybe.withDefault "Could not read the card catalog; using the built-in cards."
                    )

        collection =
            Decode.decodeValue (Decode.field "collection" (Decode.list cardDecoder)) value
                |> Result.withDefault []

        tokens =
            Decode.decodeValue (Decode.field "tokens" Decode.int) value
                |> Result.withDefault 0

        lastDrawTime =
            Decode.decodeValue (Decode.field "lastDrawTime" Decode.int) value
                |> Result.withDefault 0

        nextCardId =
            Decode.decodeValue (Decode.field "nextCardId" Decode.int) value
                |> Result.withDefault (List.length collection)
    in
    { cardCatalog = catalog
    , catalogError = catalogError
    , collection = collection
    , tokens = max 0 tokens
    , lastDrawTime = max 0 lastDrawTime
    , currentTime = 0
    , nextCardId = max 0 nextCardId
    , drawPending = False
    , lastDrawn = []
    , discoveredDevices = []
    , connectedDevice = Nothing
    , connectionStatus = "Not connected"
    , advertisingStatus = "Starting broadcast..."
    , scanning = False
    , pendingTradeId = Nothing
    , log = []
    , activeTab = CardsTab
    , rarityFilter = Nothing
    , sortOrder = "newest"
    , selectedCardId = Nothing
    }


formatDuration : Int -> String
formatDuration milliseconds =
    let
        totalSeconds =
            milliseconds // 1000

        hours =
            totalSeconds // 3600

        minutes =
            modBy 60 (totalSeconds // 60)

        seconds =
            modBy 60 totalSeconds
    in
    String.padLeft 2 '0' (String.fromInt hours)
        ++ ":"
        ++ String.padLeft 2 '0' (String.fromInt minutes)
        ++ ":"
        ++ String.padLeft 2 '0' (String.fromInt seconds)


port scanDevices : () -> Cmd msg


port connectDevice : String -> Cmd msg


port sendTradeData : Encode.Value -> Cmd msg


port startAdvertising : () -> Cmd msg


port saveState : Encode.Value -> Cmd msg


port deviceFound : (Decode.Value -> msg) -> Sub msg


port connectionUpdated : (Decode.Value -> msg) -> Sub msg


port advertisingUpdated : (Decode.Value -> msg) -> Sub msg


port tradeUpdated : (Decode.Value -> msg) -> Sub msg


port dataReceived : (Decode.Value -> msg) -> Sub msg


port scanUpdated : (Decode.Value -> msg) -> Sub msg


port stateLoaded : (Decode.Value -> msg) -> Sub msg


subscriptions : Model -> Sub Msg
subscriptions _ =
    Sub.batch
        [ Time.every 1000 Tick
        , deviceFound DeviceFound
        , connectionUpdated ConnectionUpdated
        , advertisingUpdated AdvertisingUpdated
        , tradeUpdated TradeUpdated
        , dataReceived DataReceived
        , scanUpdated ScanUpdated
        , stateLoaded StateLoaded
        ]


view : Model -> Html Msg
view model =
    let
        remaining =
            remainingCooldownMs model

        drawReady =
            canDraw model

        timerProgress =
            if remaining == 0 then
                100

            else
                100 - (remaining * 100 // drawCooldownMs)

        connectedName =
            model.connectedDevice
                |> Maybe.map .name
                |> Maybe.withDefault model.connectionStatus

        page =
            case model.activeTab of
                CardsTab ->
                    viewCardsPage model remaining drawReady timerProgress

                TradingTab ->
                    viewTradingPage model connectedName

                BattleTab ->
                    viewBattlePage
    in
    div [ class "app-shell" ]
        [ header [ class "topbar" ]
            [ div [ class "brand" ]
                [ div [ class "brand-sigil", title "Card Vault" ] [ text "✦" ]
                , div []
                    [ p [ class "eyebrow" ] [ text "THE REALM OF" ]
                    , h1 [] [ text "Card Vault" ]
                    ]
                ]
            , div [ class "topbar-status" ]
                [ span [ class "status-dot" ] []
                , span [] [ text model.advertisingStatus ]
                ]
            ]
        , main_ [ class "main-content" ]
            [ viewTabs model.activeTab
            , page
            , viewActivity model.log
            , viewSelectedCard model
            ]
        , footer [ class "footer" ] [ text "An offline realm • Your collection is stored on this device" ]
        ]


viewTabs : Tab -> Html Msg
viewTabs activeTab =
    nav [ class "tab-nav" ]
        [ tabButton activeTab CardsTab "Cards"
        , tabButton activeTab TradingTab "Trading"
        , tabButton activeTab BattleTab "Battle · WIP"
        ]


tabButton : Tab -> Tab -> String -> Html Msg
tabButton activeTab tab label =
    button
        [ class (if activeTab == tab then "tab-button active" else "tab-button")
        , onClick (ChangeTab tab)
        ]
        [ text label ]


viewCardsPage : Model -> Int -> Bool -> Int -> Html Msg
viewCardsPage model remaining drawReady timerProgress =
    section []
        [ section [ class "welcome-panel" ]
            [ div [ class "welcome-copy" ]
                [ p [ class "eyebrow" ] [ text "YOUR OFFLINE COLLECTION" ]
                , h2 [] [ text "A new legend begins with a single card." ]
                , p [ class "muted" ] [ text "Gather a pack, grow your vault, and trade with nearby players over Bluetooth." ]
                ]
            , div [ class "welcome-emblem" ] [ text "ᛟ" ]
            ]
        , section [ class "panel draw-panel draw-card-panel" ]
            [ div [ class "panel-heading" ]
                [ div []
                    [ p [ class "eyebrow" ] [ text "THE DAILY SUMMON" ]
                    , h2 [] [ text "Draw a pack" ]
                    ]
                , span [ class "pack-count" ] [ text "5 CARDS" ]
                ]
            , p [ class "muted" ] [ text "A fresh pack is ready every hour. Cards stay in your vault until you trade or dismiss them." ]
            , div [ class "timer-row" ]
                [ span [ class "timer-label" ] [ text (if remaining == 0 then "NEXT PACK" else "NEXT PACK IN") ]
                , span [ class (if remaining == 0 then "timer-value timer-ready" else "timer-value") ]
                    [ text (if remaining == 0 then "READY" else formatDuration remaining) ]
                ]
            , div [ class "timer-track" ]
                [ div [ class "timer-fill", Html.Attributes.style "width" (String.fromInt timerProgress ++ "%") ] [] ]
            , div [ class "draw-footer" ]
                [ button
                    [ class "button button-gold draw-button"
                    , onClick RequestDraw
                    , disabled (not drawReady)
                    ]
                    [ text
                        (if model.drawPending then
                            "Drawing pack..."

                         else if remaining == 0 then
                            "Draw 5 Cards"

                         else if drawReady then
                            "Draw Early · 10 Tokens"

                         else
                            "Pack Sealed"
                        )
                    ]
                , div [ class "token-note" ]
                    [ span [ class "token-icon" ] [ text "✧" ]
                    , span [] [ text (String.fromInt model.tokens ++ " / 10 tokens") ]
                    ]
                ]
            , p [ class "hint" ]
                [ text
                    (if remaining > 0 then
                        "Spend 10 tokens to draw early. Dismissing a card earns tokens based on its rarity."

                     else
                        "Your next pack is ready. Dismiss cards for tokens when you want an early draw."
                    )
                ]
            ]
        , if model.catalogError == "" then
            text ""

          else
            p [ class "catalog-warning" ] [ text model.catalogError ]
        , if List.isEmpty model.lastDrawn then
            text ""

          else
            section [ class "recent-draw" ]
                [ div [ class "section-heading" ]
                    [ div []
                        [ p [ class "eyebrow" ] [ text "FRESH FROM THE DECK" ]
                        , h2 [] [ text "Your new cards" ]
                        ]
                    , span [ class "muted small" ] [ text (String.fromInt (List.length model.lastDrawn) ++ " added to your vault") ]
                    ]
                , div [ class "card-grid recent-grid" ] (List.map (viewCard model) model.lastDrawn)
                ]
        , section [ class "collection-section" ]
            [ div [ class "section-heading" ]
                [ div []
                    [ p [ class "eyebrow" ] [ text "YOUR KEEP" ]
                    , h2 [] [ text "Card collection" ]
                    ]
                , span [ class "collection-count" ]
                    [ text (String.fromInt (List.length model.collection) ++ " cards") ]
                ]
            , if List.isEmpty model.collection then
                div [ class "empty-state" ]
                    [ div [ class "empty-mark" ] [ text "✧" ]
                    , h3 [] [ text "Your vault awaits its first legend" ]
                    , p [ class "muted" ] [ text "Draw your first pack to see your cards here." ]
                    ]

              else
                div []
                    [ div [ class "collection-controls" ]
                        [ label [ class "filter-control" ]
                            [ span [] [ text "Rarity" ]
                            , select [ onInput SetRarityFilter ]
                                [ option [ value "All", selected (model.rarityFilter == Nothing) ] [ text "All rarities" ]
                                , option [ value "Common", selected (model.rarityFilter == Just Common) ] [ text "Common" ]
                                , option [ value "Uncommon", selected (model.rarityFilter == Just Uncommon) ] [ text "Uncommon" ]
                                , option [ value "Rare", selected (model.rarityFilter == Just Rare) ] [ text "Rare" ]
                                , option [ value "Epic", selected (model.rarityFilter == Just Epic) ] [ text "Epic" ]
                                , option [ value "Legendary", selected (model.rarityFilter == Just Legendary) ] [ text "Legendary" ]
                                ]
                            ]
                        , label [ class "filter-control" ]
                            [ span [] [ text "Sort by" ]
                            , select [ onInput SetSortOrder ]
                                [ option [ value "newest", selected (model.sortOrder == "newest") ] [ text "Newest" ]
                                , option [ value "name", selected (model.sortOrder == "name") ] [ text "Name" ]
                                , option [ value "rarity", selected (model.sortOrder == "rarity") ] [ text "Rarity" ]
                                , option [ value "power", selected (model.sortOrder == "power") ] [ text "Total stats" ]
                                ]
                            ]
                        , span [ class "muted small filter-count" ]
                            [ text (String.fromInt (List.length (visibleCards model)) ++ " shown") ]
                        ]
                    , if List.isEmpty (visibleCards model) then
                        div [ class "empty-state filtered-empty" ]
                            [ h3 [] [ text "No cards match these filters" ]
                            , p [ class "muted" ] [ text "Try a different rarity or sort selection." ]
                            ]

                      else
                        div [ class "card-grid" ] (List.map (viewCard model) (visibleCards model))
                    ]
            ]
        ]


visibleCards : Model -> List Card
visibleCards model =
    let
        matching =
            case model.rarityFilter of
                Nothing ->
                    model.collection

                Just rarity ->
                    List.filter (\card -> card.rarity == rarity) model.collection
    in
    case model.sortOrder of
        "name" ->
            List.sortBy (.name >> String.toLower) matching

        "rarity" ->
            List.sortBy (\card -> rarityCode card.rarity) matching

        "power" ->
            List.sortBy (\card -> -(card.stats.health + card.stats.attack + card.stats.defense)) matching

        _ ->
            matching


viewTradingPage : Model -> String -> Html Msg
viewTradingPage model connectedName =
    section [ class "page-content" ]
        [ div [ class "section-heading page-heading" ]
            [ div []
                [ p [ class "eyebrow" ] [ text "NEARBY PLAYERS" ]
                , h2 [] [ text "Bluetooth trading" ]
                , p [ class "muted" ] [ text "Connect with another player, then choose a card from your collection to send." ]
                ]
            , span [ class "trade-mark" ] [ text "⌁" ]
            ]
        , div [ class "panel trade-panel" ]
            [ div [ class "panel-heading" ]
                [ h3 [] [ text "Connection" ]
                , span [ class "pack-count" ] [ text (if model.connectedDevice == Nothing then "NOT CONNECTED" else "CONNECTED") ]
                ]
            , div [ class "connection-card" ]
                [ span [ class (if model.connectedDevice == Nothing then "connection-indicator" else "connection-indicator connected") ] []
                , div []
                    [ h3 [] [ text connectedName ]
                    , p [ class "muted small" ] [ text model.advertisingStatus ]
                    ]
                ]
            , div [ class "trade-actions" ]
                [ button [ class "button button-outline", onClick ScanDevices, disabled model.scanning ]
                    [ text (if model.scanning then "Searching..." else "Find players") ]
                , button
                    [ class "button button-quiet"
                    , onClick StartAdvertising
                    , disabled (model.advertisingStatus == "Starting broadcast...")
                    ]
                    [ text "Restart broadcast" ]
                ]
            , if List.isEmpty model.discoveredDevices then
                p [ class "hint device-hint" ] [ text "Keep Bluetooth on and find a nearby player to begin trading." ]

              else
                ul [ class "device-list" ] (List.map viewDevice model.discoveredDevices)
            ]
        , section [ class "collection-section" ]
            [ div [ class "section-heading" ]
                [ div []
                    [ p [ class "eyebrow" ] [ text "CHOOSE A CARD" ]
                    , h2 [] [ text "Your collection" ]
                    ]
                , span [ class "collection-count" ] [ text (String.fromInt (List.length model.collection) ++ " cards") ]
                ]
            , if List.isEmpty model.collection then
                div [ class "empty-state" ]
                    [ h3 [] [ text "No cards to trade yet" ]
                    , p [ class "muted" ] [ text "Draw a pack from the Cards tab first." ]
                    ]

              else
                div [ class "card-grid" ] (List.map (viewCard model) model.collection)
            ]
        ]


viewBattlePage : Html Msg
viewBattlePage =
    section [ class "page-content battle-page" ]
        [ p [ class "eyebrow" ] [ text "COMING SOON" ]
        , h2 [] [ text "Battle" ]
        , div [ class "panel battle-panel" ]
            [ div [ class "battle-mark" ] [ text "⚔" ]
            , h3 [] [ text "Battle mode is a work in progress" ]
            , p [ class "muted" ] [ text "Fair battle rules are still being designed. Your cards and stats are ready to use once the rules are settled." ]
            ]
        ]


viewActivity : List String -> Html Msg
viewActivity log =
    if List.isEmpty log then
        text ""

    else
        section [ class "activity-section" ]
            [ p [ class "eyebrow" ] [ text "RECENT CHRONICLE" ]
            , ul [ class "activity-list" ]
                (List.take 4 (List.map (\entry -> li [] [ text entry ]) log))
            ]


viewCard : Model -> Card -> Html Msg
viewCard model card =
    button [ class ("card-tile card-tile-button rarity-" ++ String.toLower (rarityToString card.rarity)), onClick (SelectCard card.id) ]
        [ div [ class "card-art" ]
            (case card.artUrl of
                Just imageUrl ->
                    [ img [ src imageUrl, alt (card.name ++ " card art") ] [] ]

                Nothing ->
                    [ span [ class "card-art-sigil" ] [ text "✦" ]
                    , span [ class "art-caption" ] [ text (rarityToString card.rarity) ]
                    ]
            )
        , div [ class "card-details" ]
            [ div [ class "card-title-row" ]
                [ h3 [] [ text card.name ]
                , span [ class "rarity-label" ] [ text (rarityToString card.rarity) ]
                ]
            , div [ class "stats-row compact-stats" ]
                [ span [] [ text ("HP " ++ String.fromInt card.stats.health) ]
                , span [] [ text ("ATK " ++ String.fromInt card.stats.attack) ]
                , span [] [ text ("DEF " ++ String.fromInt card.stats.defense) ]
                ]
            ]
        ]


viewSelectedCard : Model -> Html Msg
viewSelectedCard model =
    case model.selectedCardId of
        Nothing ->
            text ""

        Just selectedId ->
            model.collection
                |> List.filter (\card -> card.id == selectedId)
                |> List.head
                |> Maybe.map (viewCardDetails model)
                |> Maybe.withDefault (text "")


viewCardDetails : Model -> Card -> Html Msg
viewCardDetails model card =
    let
        isPending =
            model.pendingTradeId == Just card.id
    in
    div [ class "card-modal-backdrop" ]
        [ section [ class ("card-modal rarity-" ++ String.toLower (rarityToString card.rarity)) ]
            [ div [ class "modal-heading" ]
                [ div []
                    [ p [ class "eyebrow" ] [ text (rarityToString card.rarity ++ " CARD") ]
                    , h2 [] [ text card.name ]
                    ]
                , button [ class "modal-close", onClick CloseCardDetails, title "Close card details" ] [ text "×" ]
                ]
            , div [ class "modal-card-content" ]
                [ div [ class "modal-art" ]
                    (case card.artUrl of
                        Just imageUrl ->
                            [ img [ src imageUrl, alt (card.name ++ " card art") ] [] ]

                        Nothing ->
                            [ span [ class "card-art-sigil" ] [ text "✦" ]
                            , span [ class "art-caption" ] [ text (rarityToString card.rarity) ]
                            ]
                    )
                , div [ class "modal-card-details" ]
                    [ p [ class "muted" ] [ text "Card stats" ]
                    , div [ class "stats-row modal-stats" ]
                        [ viewStat "HEALTH" card.stats.health
                        , viewStat "ATTACK" card.stats.attack
                        , viewStat "DEFENSE" card.stats.defense
                        ]
                    , p [ class "muted small" ] [ text ("Dismiss value: " ++ String.fromInt (tokensForRarity card.rarity) ++ " tokens") ]
                    , div [ class "modal-actions" ]
                        [ button
                            [ class "button button-quiet"
                            , onClick (DiscardCard card.id)
                            , disabled isPending
                            , title ("Dismiss for " ++ String.fromInt (tokensForRarity card.rarity) ++ " tokens")
                            ]
                            [ text ("Dismiss +" ++ String.fromInt (tokensForRarity card.rarity) ++ " ✧") ]
                        , button
                            [ class "button button-outline"
                            , onClick (OfferCard card.id)
                            , disabled (model.connectedDevice == Nothing || model.pendingTradeId /= Nothing)
                            ]
                            [ text (if isPending then "Sending..." else "Trade") ]
                        ]
                    ]
                ]
            ]
        ]


viewStat : String -> Int -> Html Msg
viewStat label value =
    div [ class "stat" ]
        [ span [ class "stat-label" ] [ text label ]
        , span [ class "stat-value" ] [ text (String.fromInt value) ]
        ]


viewDevice : Device -> Html Msg
viewDevice device =
    li [ class "device-row" ]
        [ div []
            [ h3 [] [ text device.name ]
            , p [ class "muted small" ] [ text "Nearby player" ]
            ]
        , button [ class "button button-small button-gold", onClick (ConnectToDevice device.id) ]
            [ text "Connect" ]
        ]


main : Program Encode.Value Model Msg
main =
    Browser.element
        { init = init
        , update = update
        , subscriptions = subscriptions
        , view = view
        }
