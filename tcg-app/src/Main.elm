port module Main exposing (main)

import Browser
import Html exposing (Html, article, button, div, footer, h1, h2, h3, h4, header, img, label, li, main_, nav, option, p, section, select, span, strong, text, ul)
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
    , specialAttack : Int
    , specialDefense : Int
    , speed : Int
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


type BattlePhase
    = BattleIdle
    | BattlePreparing
    | BattleCommitted
    | BattleRevealing
    | BattleResolving
    | BattleWaitingForResult
    | BattleWaitingForPrize
    | BattleWon
    | BattleLost
    | BattleDrawn
    | BattleAborted


type alias BattleCard =
    { id : String
    , name : String
    , rarity : Rarity
    , stats : Stats
    }


type alias DuelResult =
    { winner : String
    , rounds : Int
    , hpA : Int
    , hpB : Int
    , scoreA : Float
    , scoreB : Float
    }


type alias BattleReveal =
    { version : Int
    , seed : String
    , nonce : String
    , order : List String
    }


type alias BattleRevealCheck =
    { valid : Bool
    , seed : String
    , nonce : String
    , order : List String
    , error : String
    }


type alias BattleResult =
    { scoreA : Float
    , scoreB : Float
    , winner : String
    , prizeIndex : Int
    , duels : List DuelResult
    , speedA : Int
    , speedB : Int
    }


type alias PendingCardTransfer =
    { transactionId : String
    , peerId : String
    , card : Card
    }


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
    , battleSelection : List String
    , battleOpponentDeck : List BattleCard
    , battlePhase : BattlePhase
    , battleError : String
    , battleLocalSeed : Maybe String
    , battleLocalNonce : Maybe String
    , battleLocalCommit : Maybe String
    , battleRemoteCommit : Maybe String
    , battleRemoteReveal : Maybe Decode.Value
    , battleRevealCheckPending : Bool
    , battleLocalRevealSent : Bool
    , battleRemoteSeed : Maybe String
    , battleRemoteNonce : Maybe String
    , battleRemoteOrder : List String
    , battleResolveStarted : Bool
    , battleResult : Maybe BattleResult
    , battleLocalResultHash : Maybe String
    , battleRemoteResultHash : Maybe String
    , battleFinalized : Bool
    , battleLocalIsA : Bool
    , battlePeerId : Maybe String
    , prizeOutbox : List PendingCardTransfer
    , receivedPrizeTransactions : List String
    , tradeOutbox : List PendingCardTransfer
    , receivedTradeTransactions : List String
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


battleRuleVersion : Int
battleRuleVersion =
    2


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
    [ CardTemplate "Ember Whelp" Common (Stats 70 50 40 50 50 70) Nothing
    , CardTemplate "River Sprite" Common (Stats 65 45 55 50 55 60) Nothing
    , CardTemplate "Stone Guard" Uncommon (Stats 80 50 75 45 75 55) Nothing
    , CardTemplate "Wind Dancer" Uncommon (Stats 60 65 45 65 55 90) Nothing
    , CardTemplate "Frost Warden" Rare (Stats 75 70 75 65 75 70) Nothing
    , CardTemplate "Shadow Blade" Rare (Stats 60 90 55 80 55 90) Nothing
    , CardTemplate "Storm Titan" Epic (Stats 90 85 85 75 85 70) Nothing
    , CardTemplate "Void Reaper" Epic (Stats 75 70 65 100 70 110) Nothing
    , CardTemplate "Celestial Dragon" Legendary (Stats 100 100 90 90 90 90) Nothing
    , CardTemplate "Eternal Phoenix" Legendary (Stats 95 95 85 100 85 100) Nothing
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
            Random.constant (List.head cardPool |> Maybe.withDefault (CardTemplate "Unknown" Common (Stats 70 50 40 50 50 70) Nothing))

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
    | ToggleBattleCard String
    | MoveBattleCard String Int
    | StartBattle
    | BattlePrepared Decode.Value
    | BattleRevealChecked Decode.Value
    | BattleResolved Decode.Value
    | BattleWriteUpdated Decode.Value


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
            if battleLocked model && List.member cardId model.battleSelection then
                ( model, Cmd.none )

            else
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
                    if battleLocked model && model.battlePeerId /= Just deviceId then
                        ( { model | battleError = "Finish or reconnect to the current battle opponent first." }, Cmd.none )

                    else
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

                        retryPrizeOutbox =
                            if connection.connected then
                                model.prizeOutbox
                                    |> List.filter (\entry -> entry.peerId == connection.deviceId)
                                    |> List.map (\entry -> sendBattlePacket (Just entry.peerId) (prizeTransferPacket entry))
                                    |> Cmd.batch

                            else
                                Cmd.none

                        retryTradeOutbox =
                            if connection.connected then
                                model.tradeOutbox
                                    |> List.filter (\entry -> entry.peerId == connection.deviceId)
                                    |> List.map (\entry -> sendBattlePacket (Just entry.peerId) (tradeTransferPacket entry))
                                    |> Cmd.batch

                            else
                                Cmd.none

                        recoverBattle =
                            if connection.connected && model.battlePeerId == Just connection.deviceId then
                                battleRecoveryPackets model
                                    |> List.map (sendBattlePacket (Just connection.deviceId))
                                    |> Cmd.batch

                            else
                                Cmd.none
                    in
                    ( { model
                        | connectedDevice = connected
                        , connectionStatus = connection.status
                        , battlePeerId =
                            if connection.connected then
                                Just connection.deviceId

                            else
                                model.battlePeerId
                        , pendingTradeId =
                            if connection.connected then
                                model.pendingTradeId

                            else
                                Nothing
                        , log = connection.status :: model.log
                      }
                    , Cmd.batch [ retryPrizeOutbox, retryTradeOutbox, recoverBattle ]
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
            if battleLocked model && List.member cardId model.battleSelection then
                ( model, Cmd.none )

            else
                case ( model.connectedDevice, model.pendingTradeId, List.filter (\card -> card.id == cardId) model.collection |> List.head ) of
                    ( Just peer, Nothing, Just card ) ->
                        let
                            existingTransfer =
                                model.tradeOutbox
                                    |> List.filter (\entry -> entry.card.id == cardId)
                                    |> List.head

                            transfer =
                                existingTransfer
                                    |> Maybe.withDefault
                                        (PendingCardTransfer
                                            ("trade-" ++ String.fromInt model.currentTime ++ "-" ++ card.id)
                                            peer.id
                                            card
                                        )

                            alreadyQueuedForAnotherPeer =
                                existingTransfer
                                    |> Maybe.map (\entry -> entry.peerId /= peer.id)
                                    |> Maybe.withDefault False

                            updated =
                                if alreadyQueuedForAnotherPeer then
                                    model

                                else
                                    { model
                                        | pendingTradeId = Just cardId
                                        , tradeOutbox =
                                            if existingTransfer == Nothing then
                                                transfer :: model.tradeOutbox

                                            else
                                                model.tradeOutbox
                                        , log = ("Sending " ++ card.name ++ " to " ++ peer.name ++ "...") :: model.log
                                    }
                        in
                        if alreadyQueuedForAnotherPeer then
                            ( { model | log = "This card is already queued for delivery to another player." :: model.log }, Cmd.none )

                        else
                            ( updated
                            , Cmd.batch
                                [ saveState (encodeState updated)
                                , sendTradeData
                                    (Encode.object
                                        [ ( "peerId", Encode.string peer.id )
                                        , ( "id", Encode.string cardId )
                                        , ( "packet", tradeTransferPacket transfer )
                                        ]
                                    )
                                ]
                            )

                    _ ->
                        ( model, Cmd.none )

        TradeUpdated value ->
            case Decode.decodeValue tradeResultDecoder value of
                Ok ( cardId, succeeded, status ) ->
                    if model.pendingTradeId /= Just cardId then
                        ( model, Cmd.none )

                    else
                        ( { model
                            | pendingTradeId = Nothing
                            , log =
                                (if succeeded then
                                    status ++ " Waiting for the other device to confirm."

                                 else
                                    status
                                )
                                    :: model.log
                          }
                        , Cmd.none
                        )

                Err _ ->
                    ( model, Cmd.none )

        DataReceived value ->
            case Decode.decodeValue (Decode.field "t" Decode.string) value of
                Ok packetType ->
                    receiveBattlePacket packetType value model

                Err _ ->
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
                , battleSelection =
                    List.filter
                        (\cardId -> List.any (\card -> card.id == cardId) saved.collection)
                        saved.battleSelection
                , prizeOutbox = saved.prizeOutbox
                , receivedPrizeTransactions = saved.receivedPrizeTransactions
                , tradeOutbox = saved.tradeOutbox
                , receivedTradeTransactions = saved.receivedTradeTransactions
                , pendingTradeId = saved.tradeOutbox |> List.head |> Maybe.map (.card >> .id)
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

        ToggleBattleCard cardId ->
            if battleLocked model || not (List.any (\card -> card.id == cardId) model.collection) then
                ( model, Cmd.none )

            else
                let
                    selection =
                        if List.member cardId model.battleSelection then
                            List.filter ((/=) cardId) model.battleSelection

                        else if List.length model.battleSelection < 6 then
                            model.battleSelection ++ [ cardId ]

                        else
                            model.battleSelection

                    newModel =
                        { model | battleSelection = selection, battleError = "" }
                in
                ( newModel, saveState (encodeState newModel) )

        MoveBattleCard cardId offset ->
            if battleLocked model then
                ( model, Cmd.none )

            else
                let
                    newSelection =
                        moveSelectedCard cardId offset model.battleSelection

                    updated =
                        { model | battleSelection = newSelection }
                in
                ( updated, saveState (encodeState updated) )

        StartBattle ->
            let
                deckErrors =
                    validateBattleDeck (battleDeck model)
            in
            if model.connectedDevice == Nothing then
                ( { model | battleError = "Connect to the other player in the Trading tab before starting." }, Cmd.none )

            else if battleLocked model || model.battlePhase == BattlePreparing then
                ( model, Cmd.none )

            else if not (List.isEmpty deckErrors) then
                ( { model | battleError = String.join " " deckErrors }, Cmd.none )

            else
                let
                    fresh =
                        resetBattleSession model

                    peerId =
                        model.connectedDevice |> Maybe.map .id

                    ready =
                        { fresh | battlePhase = BattlePreparing, battleError = "", battlePeerId = peerId }
                in
                ( ready
                , prepareBattle
                    (Encode.object
                        [ ( "version", Encode.int battleRuleVersion )
                        , ( "order", Encode.list Encode.string ready.battleSelection )
                        ]
                    )
                )

        BattlePrepared value ->
            case Decode.decodeValue battlePreparedDecoder value of
                Ok (Just message) ->
                    ( { model | battlePhase = BattleAborted, battleError = message, log = message :: model.log }, Cmd.none )

                Ok Nothing ->
                    case Decode.decodeValue battlePreparedDataDecoder value of
                        Ok ( seed, nonce, commitment ) ->
                            let
                                committed =
                                    { model
                                        | battleLocalSeed = Just seed
                                        , battleLocalNonce = Just nonce
                                        , battleLocalCommit = Just commitment
                                        , battlePhase = BattleCommitted
                                    }

                                deckPacket =
                                    localDeckPacket committed

                                commitPacket =
                                    Encode.object
                                        [ ( "t", Encode.string "commit" )
                                        , ( "v", Encode.int battleRuleVersion )
                                        , ( "h", Encode.string commitment )
                                        ]
                            in
                            let
                                ( withReveal, revealCmd ) =
                                    sendLocalRevealIfReady committed

                                ( ready, verifyCmd ) =
                                    maybeVerifyRemoteReveal withReveal
                            in
                            ( ready
                            , Cmd.batch
                                [ sendBattlePacket ready.battlePeerId deckPacket
                                , sendBattlePacket ready.battlePeerId commitPacket
                                , revealCmd
                                , verifyCmd
                                ]
                            )

                        Err _ ->
                            ( { model | battlePhase = BattleAborted, battleError = "Could not create the battle commitment." }, Cmd.none )

                Err _ ->
                    ( { model | battlePhase = BattleAborted, battleError = "Could not create the battle commitment." }, Cmd.none )

        BattleRevealChecked value ->
            case Decode.decodeValue battleRevealResultDecoder value of
                Ok checked ->
                    if checked.valid then
                        let
                            updated =
                                { model
                                    | battleRevealCheckPending = False
                                    , battleRemoteSeed = Just checked.seed
                                    , battleRemoteNonce = Just checked.nonce
                                    , battleRemoteOrder = checked.order
                                    , battlePhase = BattleResolving
                                }
                        in
                        maybeResolveBattle updated

                    else
                        ( { model
                            | battleRevealCheckPending = False
                            , battlePhase = BattleAborted
                            , battleError = checked.error
                            , log = (if checked.error == "" then "The opponent's seed reveal was invalid." else checked.error) :: model.log
                          }
                        , Cmd.none
                        )

                Err _ ->
                    ( { model | battlePhase = BattleAborted, battleError = "Could not verify the opponent's battle reveal." }, Cmd.none )

        BattleResolved value ->
            case Decode.decodeValue battleResolvedDecoder value of
                Ok (Nothing, Just result, resultHash) ->
                    let
                        updated =
                            { model
                                | battleResult = Just result
                                , battleLocalResultHash = Just resultHash
                                , battlePhase = BattleWaitingForResult
                            }

                        packet =
                            Encode.object
                                [ ( "t", Encode.string "result" )
                                , ( "v", Encode.int battleRuleVersion )
                                , ( "h", Encode.string resultHash )
                                ]
                    in
                    maybeFinalizeBattle updated (sendBattlePacket updated.battlePeerId packet)

                Ok (Just error, _, _) ->
                    ( { model | battlePhase = BattleAborted, battleError = error, log = error :: model.log }, Cmd.none )

                Ok (Nothing, Nothing, _) ->
                    ( { model | battlePhase = BattleAborted, battleError = "The local battle result was incomplete." }, Cmd.none )

                Err _ ->
                    ( { model | battlePhase = BattleAborted, battleError = "The local battle result could not be decoded." }, Cmd.none )

        BattleWriteUpdated value ->
            case Decode.decodeValue battleWriteResultDecoder value of
                Ok ( False, status ) ->
                    ( { model
                        | battlePhase =
                            if battleLocked model then
                                BattleAborted

                            else
                                model.battlePhase
                        , battleError = status
                        , log = status :: model.log
                      }
                    , Cmd.none
                    )

                Ok ( True, _ ) ->
                    ( model, Cmd.none )

                Err _ ->
                    ( model, Cmd.none )


resetBattleSession : Model -> Model
resetBattleSession model =
    let
        preserveOpponentHandshake =
            model.battleLocalSeed == Nothing
                && (model.battlePhase == BattleIdle || model.battlePhase == BattleCommitted)
    in
    { model
        | battleOpponentDeck =
            if preserveOpponentHandshake then
                model.battleOpponentDeck

            else
                []
        , battlePhase = BattleIdle
        , battleError = ""
        , battleLocalSeed = Nothing
        , battleLocalNonce = Nothing
        , battleLocalCommit = Nothing
        , battleRemoteCommit =
            if preserveOpponentHandshake then
                model.battleRemoteCommit

            else
                Nothing
        , battleRemoteReveal =
            if preserveOpponentHandshake then
                model.battleRemoteReveal

            else
                Nothing
        , battleRevealCheckPending = False
        , battleLocalRevealSent = False
        , battleRemoteSeed = Nothing
        , battleRemoteNonce = Nothing
        , battleRemoteOrder = []
        , battleResolveStarted = False
        , battleResult = Nothing
        , battleLocalResultHash = Nothing
        , battleRemoteResultHash = Nothing
        , battleFinalized = False
        , battleLocalIsA = False
        }


localDeckPacket : Model -> Encode.Value
localDeckPacket model =
    Encode.object
        [ ( "t", Encode.string "deck" )
        , ( "v", Encode.int battleRuleVersion )
        , ( "d"
          , battleDeck model
                |> List.sortBy .id
                |> Encode.list encodeBattleCard
          )
        ]


localRevealPacket : Model -> Maybe Encode.Value
localRevealPacket model =
    case ( model.battleLocalSeed, model.battleLocalNonce ) of
        ( Just seed, Just nonce ) ->
            Just
                (Encode.object
                    [ ( "t", Encode.string "reveal" )
                    , ( "v", Encode.int battleRuleVersion )
                    , ( "s", Encode.string seed )
                    , ( "n", Encode.string nonce )
                    , ( "o", Encode.list Encode.string model.battleSelection )
                    ]
                )

        _ ->
            Nothing


battleRecoveryPackets : Model -> List Encode.Value
battleRecoveryPackets model =
    if model.battleFinalized then
        []

    else
        case model.battleLocalCommit of
            Nothing ->
                []

            Just commitment ->
                [ localDeckPacket model
                , Encode.object
                    [ ( "t", Encode.string "commit" )
                    , ( "v", Encode.int battleRuleVersion )
                    , ( "h", Encode.string commitment )
                    ]
                ]
                    ++ (if model.battleLocalRevealSent then
                            localRevealPacket model |> Maybe.map List.singleton |> Maybe.withDefault []

                        else
                            []
                       )
                    ++ (model.battleLocalResultHash
                            |> Maybe.map
                                (\resultHash ->
                                    [ Encode.object
                                        [ ( "t", Encode.string "result" )
                                        , ( "v", Encode.int battleRuleVersion )
                                        , ( "h", Encode.string resultHash )
                                        ]
                                    ]
                                )
                            |> Maybe.withDefault []
                       )


prizeCardPacket : Card -> Encode.Value
prizeCardPacket card =
    Encode.object
        [ ( "id", Encode.string card.id )
        , ( "name", Encode.string card.name )
        , ( "rarity", Encode.string (rarityToString card.rarity) )
        , ( "stats", encodeStats card.stats )
        , ( "artUrl", card.artUrl |> Maybe.map Encode.string |> Maybe.withDefault Encode.null )
        ]


prizeTransferPacket : PendingCardTransfer -> Encode.Value
prizeTransferPacket entry =
    Encode.object
        [ ( "t", Encode.string "prize" )
        , ( "v", Encode.int battleRuleVersion )
        , ( "x", Encode.string entry.transactionId )
        , ( "c", prizeCardPacket entry.card )
        ]


tradeTransferPacket : PendingCardTransfer -> Encode.Value
tradeTransferPacket entry =
    Encode.object
        [ ( "t", Encode.string "trade" )
        , ( "v", Encode.int battleRuleVersion )
        , ( "x", Encode.string entry.transactionId )
        , ( "c", prizeCardPacket entry.card )
        ]


prizeAckPacket : String -> Encode.Value
prizeAckPacket transactionId =
    Encode.object
        [ ( "t", Encode.string "prizeAck" )
        , ( "v", Encode.int battleRuleVersion )
        , ( "x", Encode.string transactionId )
        ]


receiveBattlePacket : String -> Decode.Value -> Model -> ( Model, Cmd Msg )
receiveBattlePacket packetType value model =
    case packetType of
        "deck" ->
            case Decode.decodeValue battleDeckPacketDecoder value of
                Ok ( version, deck ) ->
                    if version /= battleRuleVersion then
                        abortBattle "The opponent uses a different battle rule version." model

                    else
                        let
                            errors =
                                validateBattleDeck deck
                        in
                        if not (List.isEmpty errors) then
                            abortBattle ("The opponent's deck is invalid: " ++ String.join " " errors) model

                        else if not (List.isEmpty model.battleOpponentDeck) && model.battleOpponentDeck /= deck then
                            abortBattle "The opponent changed their deck after sharing it." model

                        else
                            maybeVerifyRemoteReveal
                                { model
                                    | battleOpponentDeck = deck
                                    , battleError = ""
                                }

                Err _ ->
                    abortBattle "The opponent sent an unreadable battle deck." model

        "commit" ->
            case Decode.decodeValue battleCommitPacketDecoder value of
                Ok ( version, commitment ) ->
                    if version /= battleRuleVersion then
                        abortBattle "The opponent uses a different battle rule version." model

                    else if String.length commitment /= 64 then
                        abortBattle "The opponent sent a malformed battle commitment." model

                    else
                        let
                            updated =
                                { model
                                    | battleRemoteCommit = Just commitment
                                    , battlePhase =
                                        if model.battlePhase == BattleIdle then
                                            BattleCommitted

                                        else
                                            model.battlePhase
                                }

                            ( withReveal, revealCmd ) =
                                sendLocalRevealIfReady updated

                            ( ready, verifyCmd ) =
                                maybeVerifyRemoteReveal withReveal
                        in
                        ( ready, Cmd.batch [ revealCmd, verifyCmd ] )

                Err _ ->
                    abortBattle "The opponent sent an unreadable battle commitment." model

        "reveal" ->
            if model.battleRemoteReveal /= Nothing then
                ( model, Cmd.none )

            else
                maybeVerifyRemoteReveal { model | battleRemoteReveal = Just value }

        "result" ->
            case Decode.decodeValue battleResultPacketDecoder value of
                Ok ( version, resultHash ) ->
                    if version /= battleRuleVersion then
                        abortBattle "The opponent uses a different battle rule version." model

                    else if String.length resultHash /= 64 then
                        abortBattle "The opponent sent a malformed battle result hash." model

                    else
                        maybeFinalizeBattle { model | battleRemoteResultHash = Just resultHash } Cmd.none

                Err _ ->
                    abortBattle "The opponent sent an unreadable battle result." model

        "prize" ->
            receivePrize value model

        "trade" ->
            receiveTrade value model

        "prizeAck" ->
            case Decode.decodeValue battleTransactionPacketDecoder value of
                Ok ( version, transactionId ) ->
                    let
                        matchingEntry =
                            List.filter (\entry -> entry.transactionId == transactionId) model.prizeOutbox
                                |> List.head

                        fromExpectedPeer =
                            model.connectedDevice
                                |> Maybe.map .id
                                |> Maybe.withDefault ""
                    in
                    case matchingEntry of
                        Just entry ->
                            if version /= battleRuleVersion || entry.peerId /= fromExpectedPeer then
                                ( model, Cmd.none )

                            else
                                let
                                    updated =
                                        { model
                                            | prizeOutbox = List.filter (\pending -> pending.transactionId /= transactionId) model.prizeOutbox
                                            , log = ("Prize delivery confirmed for " ++ entry.card.name ++ ".") :: model.log
                                        }
                                in
                                ( updated, saveState (encodeState updated) )

                        Nothing ->
                            ( model, Cmd.none )

                Err _ ->
                    ( model, Cmd.none )

        "card" ->
            receiveTradeCard value model

        "tradeAck" ->
            receiveTradeAck value model

        _ ->
            ( { model | log = "An unknown Bluetooth message was ignored." :: model.log }, Cmd.none )


receiveTradeCard : Decode.Value -> Model -> ( Model, Cmd Msg )
receiveTradeCard value model =
    case Decode.decodeValue tradeCardDecoder value of
        Ok card ->
            if List.any (\owned -> owned.id == card.id) model.collection then
                ( { model | log = ("Duplicate card transfer ignored: " ++ card.name) :: model.log }, Cmd.none )

            else
                let
                    updated =
                        { model
                            | collection = card :: model.collection
                            , log = ("Received " ++ card.name) :: model.log
                        }
                in
                ( updated, saveState (encodeState updated) )

        Err _ ->
            ( { model | log = "A nearby device sent an unreadable card; it was ignored." :: model.log }, Cmd.none )


receivePrize : Decode.Value -> Model -> ( Model, Cmd Msg )
receivePrize value model =
    case Decode.decodeValue prizePacketDecoder value of
        Ok ( version, transactionId, card ) ->
            if List.member transactionId model.receivedPrizeTransactions then
                ( model, sendBattlePacket (model.connectedDevice |> Maybe.map .id) (prizeAckPacket transactionId) )

            else
                case expectedBattleTransactionId model of
                    Just expected ->
                        let
                            senderId =
                                model.connectedDevice |> Maybe.map .id |> Maybe.withDefault ""
                        in
                        if version /= battleRuleVersion || transactionId /= expected || model.battlePhase /= BattleWaitingForPrize then
                            ( { model | log = "An unexpected battle prize was ignored." :: model.log }, Cmd.none )

                        else if not (List.isEmpty (validateBattleCard (battleCardFrom card))) then
                            ( { model | battleError = "The battle prize has invalid stats and was rejected." }, Cmd.none )

                        else if senderId == "" || Just senderId /= model.battlePeerId then
                            ( { model | battleError = "The prize arrived from an unexpected player." }, Cmd.none )

                        else
                            let
                                receivedCard =
                                    if List.any (\owned -> owned.id == card.id) model.collection then
                                        { card | id = "prize-" ++ transactionId }

                                    else
                                        card

                                updated =
                                    { model
                                        | collection = receivedCard :: model.collection
                                        , receivedPrizeTransactions = transactionId :: model.receivedPrizeTransactions
                                        , battlePhase = BattleWon
                                        , battleError = ""
                                        , log = ("Won " ++ receivedCard.name ++ " as the battle prize.") :: model.log
                                    }
                            in
                            ( updated
                            , Cmd.batch
                                [ saveState (encodeState updated)
                                , sendBattlePacket (Just senderId) (prizeAckPacket transactionId)
                                ]
                            )

                    Nothing ->
                        ( { model | log = "A battle prize arrived without a matching completed battle." :: model.log }, Cmd.none )

        Err _ ->
            ( { model | log = "An invalid battle prize was ignored." :: model.log }, Cmd.none )


tradeAckPacket : String -> Encode.Value
tradeAckPacket transactionId =
    Encode.object
        [ ( "t", Encode.string "tradeAck" )
        , ( "v", Encode.int battleRuleVersion )
        , ( "x", Encode.string transactionId )
        ]


receiveTrade : Decode.Value -> Model -> ( Model, Cmd Msg )
receiveTrade value model =
    case Decode.decodeValue prizePacketDecoder value of
        Ok ( version, transactionId, card ) ->
            if version /= battleRuleVersion then
                ( { model | log = "A card trade used an unsupported protocol version." :: model.log }, Cmd.none )

            else if List.member transactionId model.receivedTradeTransactions then
                ( model, sendBattlePacket (model.connectedDevice |> Maybe.map .id) (tradeAckPacket transactionId) )

            else if model.connectedDevice == Nothing then
                ( { model | log = "A card transfer arrived without an active player connection." :: model.log }, Cmd.none )

            else if not (List.isEmpty (validateBattleCard (battleCardFrom card))) then
                ( { model | log = "A card transfer with invalid battle stats was rejected." :: model.log }, Cmd.none )

            else
                let
                    receivedCard =
                        if List.any (\owned -> owned.id == card.id) model.collection then
                            { card | id = "trade-" ++ transactionId }

                        else
                            card

                    updated =
                        { model
                            | collection = receivedCard :: model.collection
                            , receivedTradeTransactions = transactionId :: model.receivedTradeTransactions
                            , log = ("Received " ++ receivedCard.name ++ " by trade.") :: model.log
                        }
                in
                ( updated
                , Cmd.batch
                    [ saveState (encodeState updated)
                    , sendBattlePacket (model.connectedDevice |> Maybe.map .id) (tradeAckPacket transactionId)
                    ]
                )

        Err _ ->
            ( { model | log = "An invalid card trade was ignored." :: model.log }, Cmd.none )


receiveTradeAck : Decode.Value -> Model -> ( Model, Cmd Msg )
receiveTradeAck value model =
    case Decode.decodeValue battleTransactionPacketDecoder value of
        Ok ( version, transactionId ) ->
            case List.filter (\entry -> entry.transactionId == transactionId) model.tradeOutbox |> List.head of
                Just entry ->
                    if version /= battleRuleVersion
                        || (model.connectedDevice |> Maybe.map .id) /= Just entry.peerId then
                        ( model, Cmd.none )

                    else
                        let
                            updated =
                                { model
                                    | collection = List.filter (\card -> card.id /= entry.card.id) model.collection
                                    , lastDrawn = List.filter (\card -> card.id /= entry.card.id) model.lastDrawn
                                    , tradeOutbox = List.filter (\pending -> pending.transactionId /= transactionId) model.tradeOutbox
                                    , pendingTradeId =
                                        if model.pendingTradeId == Just entry.card.id then
                                            Nothing

                                        else
                                            model.pendingTradeId
                                    , selectedCardId =
                                        if model.selectedCardId == Just entry.card.id then
                                            Nothing

                                        else
                                            model.selectedCardId
                                    , log = ("Trade confirmed: " ++ entry.card.name ++ " was delivered.") :: model.log
                                }
                        in
                        ( updated, saveState (encodeState updated) )

                Nothing ->
                    ( model, Cmd.none )

        Err _ ->
            ( model, Cmd.none )


expectedBattleTransactionId : Model -> Maybe String
expectedBattleTransactionId model =
    case ( model.battleLocalSeed, model.battleRemoteSeed, model.battleLocalResultHash ) of
        ( Just localSeed, Just remoteSeed, Just resultHash ) ->
            let
                seeds =
                    List.sort [ localSeed, remoteSeed ]
            in
            case seeds of
                [ first, second ] ->
                    Just ("battle-" ++ first ++ "-" ++ second ++ "-" ++ resultHash)

                _ ->
                    Nothing

        _ ->
            Nothing


abortBattle : String -> Model -> ( Model, Cmd Msg )
abortBattle message model =
    ( { model
        | battlePhase = BattleAborted
        , battleError = message
        , log = message :: model.log
      }
    , Cmd.none
    )


sendLocalRevealIfReady : Model -> ( Model, Cmd Msg )
sendLocalRevealIfReady model =
    case ( model.battleLocalSeed, model.battleLocalNonce, model.battleRemoteCommit ) of
        ( Just seed, Just nonce, Just _ ) ->
            if model.battleLocalRevealSent then
                ( model, Cmd.none )

            else
                let
                    updated =
                        { model | battleLocalRevealSent = True, battlePhase = BattleRevealing }

                    packet =
                        Encode.object
                            [ ( "t", Encode.string "reveal" )
                            , ( "v", Encode.int battleRuleVersion )
                            , ( "s", Encode.string seed )
                            , ( "n", Encode.string nonce )
                            , ( "o", Encode.list Encode.string updated.battleSelection )
                            ]
                in
                ( updated, sendBattlePacket updated.battlePeerId packet )

        _ ->
            ( model, Cmd.none )


maybeVerifyRemoteReveal : Model -> ( Model, Cmd Msg )
maybeVerifyRemoteReveal model =
    case ( model.battleRemoteCommit, model.battleRemoteReveal ) of
        ( Just commitment, Just reveal ) ->
            if List.length model.battleOpponentDeck /= 6
                || model.battleRevealCheckPending
                || model.battleRemoteSeed /= Nothing then
                ( model, Cmd.none )

            else
                case Decode.decodeValue battleRevealDataDecoder reveal of
                    Ok revealData ->
                        let
                            updated =
                                { model | battleRevealCheckPending = True }
                        in
                        ( updated
                        , verifyBattleReveal
                            (Encode.object
                                [ ( "version", Encode.int revealData.version )
                                , ( "seed", Encode.string revealData.seed )
                                , ( "nonce", Encode.string revealData.nonce )
                                , ( "order", Encode.list Encode.string revealData.order )
                                , ( "commit", Encode.string commitment )
                                , ( "deckIds", Encode.list Encode.string (List.map .id model.battleOpponentDeck) )
                                ]
                            )
                        )

                    Err _ ->
                        abortBattle "The opponent sent an unreadable seed reveal." model

        _ ->
            ( model, Cmd.none )


maybeResolveBattle : Model -> ( Model, Cmd Msg )
maybeResolveBattle model =
    case ( model.battleLocalSeed, model.battleRemoteSeed ) of
        ( Just localSeed, Just remoteSeed ) ->
            if model.battleResolveStarted then
                ( model, Cmd.none )

            else
                let
                    localCards =
                        battleDeck model

                    remoteCards =
                        model.battleRemoteOrder
                            |> List.filterMap
                                (\cardId ->
                                    model.battleOpponentDeck
                                        |> List.filter (\card -> card.id == cardId)
                                        |> List.head
                                )

                    localIsA =
                        if localSeed /= remoteSeed then
                            localSeed < remoteSeed

                        else
                            case ( model.battleLocalNonce, model.battleRemoteNonce ) of
                                ( Just localNonce, Just remoteNonce ) ->
                                    if localNonce /= remoteNonce then
                                        localNonce < remoteNonce

                                    else
                                        Maybe.withDefault "" model.battleLocalCommit
                                            < Maybe.withDefault "" model.battleRemoteCommit

                                _ ->
                                    False

                    ( deckA, deckB ) =
                        if localIsA then
                            ( localCards, remoteCards )

                        else
                            ( remoteCards, localCards )

                    updated =
                        { model
                            | battleResolveStarted = True
                            , battleLocalIsA = localIsA
                            , battlePhase = BattleResolving
                        }
                in
                if List.length deckA /= 6 || List.length deckB /= 6 then
                    abortBattle "A revealed card order did not match the shared decks." model

                else
                    ( updated
                    , resolveBattle
                        (Encode.object
                            [ ( "seedA", Encode.string (if localIsA then localSeed else remoteSeed) )
                            , ( "seedB", Encode.string (if localIsA then remoteSeed else localSeed) )
                            , ( "deckA", Encode.list encodeBattleCard deckA )
                            , ( "deckB", Encode.list encodeBattleCard deckB )
                            ]
                        )
                    )

        _ ->
            ( model, Cmd.none )


maybeFinalizeBattle : Model -> Cmd Msg -> ( Model, Cmd Msg )
maybeFinalizeBattle model extraCmd =
    case ( model.battleResult, model.battleLocalResultHash, model.battleRemoteResultHash ) of
        ( Just result, Just localHash, Just remoteHash ) ->
            if localHash /= remoteHash then
                abortBattle "Battle result hashes did not match. No prize was transferred." model

            else if model.battleFinalized then
                ( model, extraCmd )

            else if result.winner == "draw" then
                let
                    updated =
                        { model
                            | battlePhase = BattleDrawn
                            , battleFinalized = True
                            , log = "The battle ended in a draw. No card changed hands." :: model.log
                        }
                in
                ( updated, Cmd.batch [ extraCmd, saveState (encodeState updated) ] )

            else
                let
                    localWon =
                        (result.winner == "A" && model.battleLocalIsA)
                            || (result.winner == "B" && not model.battleLocalIsA)

                    updated =
                        { model | battleFinalized = True }
                in
                if localWon then
                    let
                        winnerModel =
                            { updated
                                | battlePhase = BattleWaitingForPrize
                                , log = "Both devices verified the result. Waiting for the prize card." :: model.log
                            }
                    in
                    ( winnerModel, Cmd.batch [ extraCmd, saveState (encodeState winnerModel) ] )

                else
                    case ( List.drop result.prizeIndex (battleDeck model) |> List.head, model.battlePeerId ) of
                        ( Just prize, Just peerId ) ->
                            let
                                transactionId =
                                    expectedBattleTransactionId model |> Maybe.withDefault ""

                                outboxEntry =
                                    PendingCardTransfer transactionId peerId
                                        (model.collection
                                            |> List.filter (\card -> card.id == prize.id)
                                            |> List.head
                                            |> Maybe.withDefault
                                                { id = prize.id
                                                , name = prize.name
                                                , rarity = prize.rarity
                                                , stats = prize.stats
                                                , artUrl = Nothing
                                                }
                                        )

                                updatedLoss =
                                    { updated
                                        | battlePhase = BattleLost
                                        , collection = List.filter (\card -> card.id /= prize.id) model.collection
                                        , lastDrawn = List.filter (\card -> card.id /= prize.id) model.lastDrawn
                                        , prizeOutbox = outboxEntry :: model.prizeOutbox
                                        , log = ("Battle lost. " ++ prize.name ++ " is queued for delivery.") :: model.log
                                    }

                                sendPrize =
                                    case model.connectedDevice of
                                        Just device ->
                                            if device.id == peerId then
                                                sendBattlePacket (Just peerId) (prizeTransferPacket outboxEntry)

                                            else
                                                Cmd.none

                                        Nothing ->
                                            Cmd.none
                            in
                            ( updatedLoss
                            , Cmd.batch [ extraCmd, saveState (encodeState updatedLoss), sendPrize ]
                            )

                        _ ->
                            abortBattle "The losing card or opponent identity was unavailable; no prize was removed." model

        _ ->
            ( model, extraCmd )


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


rarityCost : Rarity -> Int
rarityCost rarity =
    case rarity of
        Common ->
            1

        Uncommon ->
            2

        Rare ->
            4

        Epic ->
            6

        Legendary ->
            7


rarityStatBudget : Rarity -> Int
rarityStatBudget rarity =
    case rarity of
        Common ->
            330

        Uncommon ->
            380

        Rare ->
            430

        Epic ->
            490

        Legendary ->
            560


statsAsList : Stats -> List Int
statsAsList stats =
    [ stats.health, stats.attack, stats.defense, stats.specialAttack, stats.specialDefense, stats.speed ]


battleCardFrom : Card -> BattleCard
battleCardFrom card =
    { id = card.id
    , name = card.name
    , rarity = card.rarity
    , stats = card.stats
    }


battleDeck : Model -> List BattleCard
battleDeck model =
    List.filterMap
        (\cardId ->
            model.collection
                |> List.filter (\card -> card.id == cardId)
                |> List.head
                |> Maybe.map battleCardFrom
        )
        model.battleSelection


moveSelectedCard : String -> Int -> List String -> List String
moveSelectedCard cardId offset selection =
    case
        selection
            |> List.indexedMap Tuple.pair
            |> List.filter (\( _, id ) -> id == cardId)
            |> List.head
    of
        Nothing ->
            selection

        Just ( oldIndex, _ ) ->
            let
                withoutCard =
                    List.filter ((/=) cardId) selection

                newIndex =
                    clamp 0 (List.length selection - 1) (oldIndex + offset)
            in
            List.take newIndex withoutCard ++ [ cardId ] ++ List.drop newIndex withoutCard


validateBattleDeck : List BattleCard -> List String
validateBattleDeck deck =
    let
        copies =
            List.foldl
                (\card names ->
                    if List.member card.name names then
                        names

                    else
                        card.name :: names
                )
                []
                deck

        copyErrors =
            List.filterMap
                (\name ->
                    if List.length (List.filter (\card -> card.name == name) deck) > 2 then
                        Just (name ++ " appears more than twice.")

                    else
                        Nothing
                )
                copies

        cardErrors =
            List.concatMap validateBattleCard deck

        cost =
            List.sum (List.map (.rarity >> rarityCost) deck)

        sizeErrors =
            if List.length deck /= 6 then
                [ "Choose exactly six cards." ]

            else
                []

        costErrors =
            if cost > 20 then
                [ "Deck cost " ++ String.fromInt cost ++ " exceeds the 20-point cap." ]

            else
                []
    in
    sizeErrors ++ costErrors ++ copyErrors ++ cardErrors


validateBattleCard : BattleCard -> List String
validateBattleCard card =
    let
        stats =
            statsAsList card.stats
    in
    if not (List.all (\stat -> stat >= 10 && stat <= 150) stats) then
        [ card.name ++ " has a stat outside 10–150." ]

    else if List.sum stats > rarityStatBudget card.rarity then
        [ card.name ++ " exceeds its rarity stat budget." ]

    else
        []


battleLocked : Model -> Bool
battleLocked model =
    case model.battlePhase of
        BattleCommitted ->
            True

        BattleRevealing ->
            True

        BattleResolving ->
            True

        BattleWaitingForResult ->
            True

        BattleWaitingForPrize ->
            True

        _ ->
            False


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
        , ( "specialAttack", Encode.int stats.specialAttack )
        , ( "specialDefense", Encode.int stats.specialDefense )
        , ( "speed", Encode.int stats.speed )
        ]


statsDecoder : Decode.Decoder Stats
statsDecoder =
    Decode.map3 (\health attack defense -> ( health, attack, defense ))
        (Decode.field "health" Decode.int)
        (Decode.field "attack" Decode.int)
        (Decode.field "defense" Decode.int)
        |> Decode.andThen
            (\( health, attack, defense ) ->
                Decode.map3 (Stats health attack defense)
                    (Decode.oneOf [ Decode.field "specialAttack" Decode.int, Decode.succeed (max 10 attack) ])
                    (Decode.oneOf [ Decode.field "specialDefense" Decode.int, Decode.succeed (max 10 defense) ])
                    (Decode.oneOf [ Decode.field "speed" Decode.int, Decode.succeed (max 10 ((attack + defense) // 2)) ])
            )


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


transferCardDecoder : Decode.Decoder Card
transferCardDecoder =
    Decode.map5 Card
        (Decode.field "id" Decode.string)
        (Decode.field "name" Decode.string)
        (Decode.field "rarity" rarityDecoder)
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
        statsDecoder
        (Decode.oneOf
            [ Decode.field "artUrl" (Decode.nullable Decode.string)
            , Decode.succeed Nothing
            ]
        )


encodeTradeCard : Card -> Encode.Value
encodeTradeCard card =
    Encode.object
        [ ( "t", Encode.string "card" )
        , ( "i", Encode.string card.id )
        , ( "n", Encode.string card.name )
        , ( "r", Encode.int (rarityCode card.rarity) )
        , ( "h", Encode.int card.stats.health )
        , ( "a", Encode.int card.stats.attack )
        , ( "d", Encode.int card.stats.defense )
        , ( "x", Encode.int card.stats.specialAttack )
        , ( "y", Encode.int card.stats.specialDefense )
        , ( "s", Encode.int card.stats.speed )
        , ( "u", card.artUrl |> Maybe.map Encode.string |> Maybe.withDefault Encode.null )
        ]


tradeCardDecoder : Decode.Decoder Card
tradeCardDecoder =
    Decode.map5 Card
        (Decode.field "i" Decode.string)
        (Decode.field "n" Decode.string)
        (Decode.field "r" Decode.int |> Decode.map rarityFromCode)
        (tradeStatsDecoder)
        (Decode.oneOf
            [ Decode.field "u" (Decode.nullable Decode.string)
            , Decode.succeed Nothing
            ]
        )


tradeStatsDecoder : Decode.Decoder Stats
tradeStatsDecoder =
    Decode.map3 (\health attack defense -> ( health, attack, defense ))
        (Decode.field "h" Decode.int)
        (Decode.field "a" Decode.int)
        (Decode.field "d" Decode.int)
        |> Decode.andThen
            (\( health, attack, defense ) ->
                Decode.map3 (Stats health attack defense)
                    (Decode.oneOf [ Decode.field "x" Decode.int, Decode.succeed (max 10 attack) ])
                    (Decode.oneOf [ Decode.field "y" Decode.int, Decode.succeed (max 10 defense) ])
                    (Decode.oneOf [ Decode.field "s" Decode.int, Decode.succeed (max 10 ((attack + defense) // 2)) ])
            )


encodeBattleCard : BattleCard -> Encode.Value
encodeBattleCard card =
    Encode.object
        [ ( "i", Encode.string card.id )
        , ( "n", Encode.string card.name )
        , ( "r", Encode.int (rarityCode card.rarity) )
        , ( "s"
          , Encode.list Encode.int
                [ card.stats.health
                , card.stats.attack
                , card.stats.defense
                , card.stats.specialAttack
                , card.stats.specialDefense
                , card.stats.speed
                ]
          )
        ]


battleCardDecoder : Decode.Decoder BattleCard
battleCardDecoder =
    Decode.map4 BattleCard
        (Decode.field "i" Decode.string)
        (Decode.field "n" Decode.string)
        (Decode.field "r" battleRarityDecoder)
        (Decode.field "s" (Decode.list Decode.int)
            |> Decode.andThen
                (\stats ->
                    case stats of
                        [ health, attack, defense, specialAttack, specialDefense, speed ] ->
                            Decode.succeed (Stats health attack defense specialAttack specialDefense speed)

                        _ ->
                            Decode.fail "Battle card must include exactly six stats."
                )
        )


battleRarityDecoder : Decode.Decoder Rarity
battleRarityDecoder =
    Decode.int
        |> Decode.andThen
            (\code ->
                case code of
                    0 ->
                        Decode.succeed Common

                    1 ->
                        Decode.succeed Uncommon

                    2 ->
                        Decode.succeed Rare

                    3 ->
                        Decode.succeed Epic

                    4 ->
                        Decode.succeed Legendary

                    _ ->
                        Decode.fail "Unknown battle-card rarity."
            )


encodePendingTransfer : PendingCardTransfer -> Encode.Value
encodePendingTransfer entry =
    Encode.object
        [ ( "transactionId", Encode.string entry.transactionId )
        , ( "peerId", Encode.string entry.peerId )
        , ( "card", encodeCard entry.card )
        ]


pendingTransferDecoder : Decode.Decoder PendingCardTransfer
pendingTransferDecoder =
    Decode.map3 PendingCardTransfer
        (Decode.field "transactionId" Decode.string)
        (Decode.field "peerId" Decode.string)
        (Decode.field "card" cardDecoder)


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


optionalErrorDecoder : Decode.Decoder (Maybe String)
optionalErrorDecoder =
    Decode.oneOf
        [ Decode.field "error" Decode.string |> Decode.map Just
        , Decode.succeed Nothing
        ]


battlePreparedDecoder : Decode.Decoder (Maybe String)
battlePreparedDecoder =
    optionalErrorDecoder


battlePreparedDataDecoder : Decode.Decoder ( String, String, String )
battlePreparedDataDecoder =
    Decode.map3 (\seed nonce commitment -> ( seed, nonce, commitment ))
        (Decode.field "seed" Decode.string)
        (Decode.field "nonce" Decode.string)
        (Decode.field "commit" Decode.string)


battleDeckPacketDecoder : Decode.Decoder ( Int, List BattleCard )
battleDeckPacketDecoder =
    Decode.map2 Tuple.pair
        (Decode.field "v" Decode.int)
        (Decode.field "d" (Decode.list battleCardDecoder))


battleCommitPacketDecoder : Decode.Decoder ( Int, String )
battleCommitPacketDecoder =
    Decode.map2 Tuple.pair
        (Decode.field "v" Decode.int)
        (Decode.field "h" Decode.string)


battleRevealDataDecoder : Decode.Decoder BattleReveal
battleRevealDataDecoder =
    Decode.map4 BattleReveal
        (Decode.field "v" Decode.int)
        (Decode.field "s" Decode.string)
        (Decode.field "n" Decode.string)
        (Decode.field "o" (Decode.list Decode.string))


battleResultPacketDecoder : Decode.Decoder ( Int, String )
battleResultPacketDecoder =
    Decode.map2 Tuple.pair
        (Decode.field "v" Decode.int)
        (Decode.field "h" Decode.string)


battleTransactionPacketDecoder : Decode.Decoder ( Int, String )
battleTransactionPacketDecoder =
    Decode.map2 Tuple.pair
        (Decode.field "v" Decode.int)
        (Decode.field "x" Decode.string)


prizePacketDecoder : Decode.Decoder ( Int, String, Card )
prizePacketDecoder =
    Decode.map3 (\version transactionId card -> ( version, transactionId, card ))
        (Decode.field "v" Decode.int)
        (Decode.field "x" Decode.string)
        (Decode.field "c" transferCardDecoder)


battleRevealResultDecoder : Decode.Decoder BattleRevealCheck
battleRevealResultDecoder =
    Decode.map5 BattleRevealCheck
        (Decode.field "valid" Decode.bool)
        (Decode.oneOf [ Decode.field "seed" Decode.string, Decode.succeed "" ])
        (Decode.oneOf [ Decode.field "nonce" Decode.string, Decode.succeed "" ])
        (Decode.oneOf [ Decode.field "order" (Decode.list Decode.string), Decode.succeed [] ])
        (Decode.oneOf [ Decode.field "error" Decode.string, Decode.succeed "" ])


battleResultDecoder : Decode.Decoder BattleResult
battleResultDecoder =
    Decode.map7 BattleResult
        (Decode.field "scoreA" Decode.float)
        (Decode.field "scoreB" Decode.float)
        (Decode.field "winner" Decode.string)
        (Decode.field "prizeIndex" Decode.int)
        (Decode.field "duels"
            (Decode.list
                (Decode.map6 DuelResult
                    (Decode.field "winner" Decode.string)
                    (Decode.field "rounds" Decode.int)
                    (Decode.field "hpA" Decode.int)
                    (Decode.field "hpB" Decode.int)
                    (Decode.field "scoreA" Decode.float)
                    (Decode.field "scoreB" Decode.float)
                )
            )
        )
        (Decode.field "speedA" Decode.int)
        (Decode.field "speedB" Decode.int)


battleResolvedDecoder : Decode.Decoder ( Maybe String, Maybe BattleResult, String )
battleResolvedDecoder =
    Decode.map3 (\error result hash -> ( error, result, hash ))
        optionalErrorDecoder
        (Decode.oneOf [ Decode.map Just battleResultDecoder, Decode.succeed Nothing ])
        (Decode.oneOf [ Decode.field "hash" Decode.string, Decode.succeed "" ])


battleWriteResultDecoder : Decode.Decoder ( Bool, String )
battleWriteResultDecoder =
    Decode.map2 (\success status -> ( success, status ))
        (Decode.field "success" Decode.bool)
        (Decode.field "status" Decode.string)


encodeState : Model -> Encode.Value
encodeState model =
    Encode.object
        [ ( "collection", Encode.list encodeCard model.collection )
        , ( "tokens", Encode.int model.tokens )
        , ( "lastDrawTime", Encode.int model.lastDrawTime )
        , ( "nextCardId", Encode.int model.nextCardId )
        , ( "battleSelection", Encode.list Encode.string model.battleSelection )
        , ( "prizeOutbox", Encode.list encodePendingTransfer model.prizeOutbox )
        , ( "receivedPrizeTransactions", Encode.list Encode.string model.receivedPrizeTransactions )
        , ( "tradeOutbox", Encode.list encodePendingTransfer model.tradeOutbox )
        , ( "receivedTradeTransactions", Encode.list Encode.string model.receivedTradeTransactions )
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

        battleSelection =
            Decode.decodeValue (Decode.field "battleSelection" (Decode.list Decode.string)) value
                |> Result.withDefault []

        prizeOutbox =
            Decode.decodeValue (Decode.field "prizeOutbox" (Decode.list pendingTransferDecoder)) value
                |> Result.withDefault []

        receivedPrizeTransactions =
            Decode.decodeValue (Decode.field "receivedPrizeTransactions" (Decode.list Decode.string)) value
                |> Result.withDefault []

        tradeOutbox =
            Decode.decodeValue (Decode.field "tradeOutbox" (Decode.list pendingTransferDecoder)) value
                |> Result.withDefault []

        receivedTradeTransactions =
            Decode.decodeValue (Decode.field "receivedTradeTransactions" (Decode.list Decode.string)) value
                |> Result.withDefault []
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
    , battleSelection = battleSelection
    , battleOpponentDeck = []
    , battlePhase = BattleIdle
    , battleError = ""
    , battleLocalSeed = Nothing
    , battleLocalNonce = Nothing
    , battleLocalCommit = Nothing
    , battleRemoteCommit = Nothing
    , battleRemoteReveal = Nothing
    , battleRevealCheckPending = False
    , battleLocalRevealSent = False
    , battleRemoteSeed = Nothing
    , battleRemoteNonce = Nothing
    , battleRemoteOrder = []
    , battleResolveStarted = False
    , battleResult = Nothing
    , battleLocalResultHash = Nothing
    , battleRemoteResultHash = Nothing
    , battleFinalized = False
    , battleLocalIsA = False
    , battlePeerId = Nothing
    , prizeOutbox = prizeOutbox
    , receivedPrizeTransactions = receivedPrizeTransactions
    , tradeOutbox = tradeOutbox
    , receivedTradeTransactions = receivedTradeTransactions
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


port sendBattleData : Encode.Value -> Cmd msg


sendBattlePacket : Maybe String -> Encode.Value -> Cmd Msg
sendBattlePacket peerId packet =
    sendBattleData
        (Encode.object
            [ ( "peerId", Encode.string (Maybe.withDefault "" peerId) )
            , ( "packet", packet )
            ]
        )


port prepareBattle : Encode.Value -> Cmd msg


port verifyBattleReveal : Encode.Value -> Cmd msg


port resolveBattle : Encode.Value -> Cmd msg


port startAdvertising : () -> Cmd msg


port saveState : Encode.Value -> Cmd msg


port deviceFound : (Decode.Value -> msg) -> Sub msg


port connectionUpdated : (Decode.Value -> msg) -> Sub msg


port advertisingUpdated : (Decode.Value -> msg) -> Sub msg


port tradeUpdated : (Decode.Value -> msg) -> Sub msg


port dataReceived : (Decode.Value -> msg) -> Sub msg


port scanUpdated : (Decode.Value -> msg) -> Sub msg


port stateLoaded : (Decode.Value -> msg) -> Sub msg


port battlePrepared : (Decode.Value -> msg) -> Sub msg


port battleRevealChecked : (Decode.Value -> msg) -> Sub msg


port battleResolved : (Decode.Value -> msg) -> Sub msg


port battleWriteUpdated : (Decode.Value -> msg) -> Sub msg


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
        , battlePrepared BattlePrepared
        , battleRevealChecked BattleRevealChecked
        , battleResolved BattleResolved
        , battleWriteUpdated BattleWriteUpdated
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
                    viewBattlePage model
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


viewBattlePage : Model -> Html Msg
viewBattlePage model =
    let
        chosen =
            battleDeck model

        deckCost =
            List.sum (List.map (.rarity >> rarityCost) chosen)

        deckErrors =
            validateBattleDeck chosen

        inProgress =
            battleLocked model || model.battlePhase == BattlePreparing
    in
    section [ class "page-content battle-page" ]
        [ div [ class "section-heading battle-heading" ]
            [ div []
                [ p [ class "eyebrow" ] [ text "SIX SLOTS · SEEDED DUELS" ]
                , h2 [] [ text "Battle" ]
                , p [ class "muted" ] [ text "Build a legal six-card deck, lock your slot order, and connect over Bluetooth to challenge another player." ]
                ]
            , span [ class "trade-mark" ] [ text "⚔" ]
            ]
        , div [ class "battle-columns" ]
            [ section [ class "panel deck-builder" ]
                [ div [ class "panel-heading" ]
                    [ div []
                        [ p [ class "eyebrow" ] [ text "YOUR BATTLE DECK" ]
                        , h3 [] [ text "Choose and order six" ]
                        ]
                    , span [ class (if List.length chosen == 6 && deckCost <= 20 then "deck-count valid" else "deck-count") ]
                        [ text (String.fromInt (List.length chosen) ++ " / 6 · " ++ String.fromInt deckCost ++ " / 20 cost") ]
                    ]
                , p [ class "muted small" ] [ text "Choose cards from your collection. The order you choose is the duel slot order; use the arrows to change it before locking." ]
                , if List.isEmpty model.collection then
                    div [ class "empty-state deck-empty" ]
                        [ h3 [] [ text "Your battle deck is empty" ]
                        , p [ class "muted" ] [ text "Draw a pack on the Cards tab first." ]
                        ]

                  else
                    div [ class "battle-card-picker" ]
                        (List.map (viewBattleCardChoice model) model.collection)
                , if List.isEmpty deckErrors then
                    p [ class "deck-valid-message" ] [ text "Deck rules are satisfied." ]

                  else
                    ul [ class "deck-errors" ] (List.map (\error -> li [] [ text error ]) deckErrors)
                , div [ class "battle-start-row" ]
                    [ button
                        [ class "button button-gold"
                        , onClick StartBattle
                        , disabled (inProgress || not (List.isEmpty deckErrors) || model.connectedDevice == Nothing)
                        ]
                        [ text
                            (if model.battlePhase == BattlePreparing then
                                "Preparing commitment..."

                             else if inProgress then
                                "Battle in progress"

                             else if model.battlePhase == BattleAborted || model.battlePhase == BattleWon || model.battlePhase == BattleLost || model.battlePhase == BattleDrawn then
                                "Start another battle"

                             else
                                "Lock order & challenge"
                            )
                        ]
                    , if model.connectedDevice == Nothing then
                        button [ class "button button-outline", onClick (ChangeTab TradingTab) ] [ text "Connect in Trading" ]

                      else
                        span [ class "muted small" ] [ text ("Connected to " ++ (Maybe.withDefault "player" (Maybe.map .name model.connectedDevice))) ]
                    ]
                ]
            , section [ class "panel battle-status-panel" ]
                [ p [ class "eyebrow" ] [ text "BATTLE STATUS" ]
                , h3 [] [ text (battlePhaseLabel model.battlePhase) ]
                , p [ class "muted battle-status-copy" ] [ text (battlePhaseDescription model) ]
                , if model.battleError == "" then
                    text ""

                  else
                    p [ class "battle-error" ] [ text model.battleError ]
                , if List.isEmpty model.battleOpponentDeck then
                    p [ class "hint" ] [ text "Once connected, both players lock their decks. The opponent's order stays hidden until both seed commitments are exchanged." ]

                  else
                    div [ class "opponent-deck" ]
                        [ p [ class "eyebrow" ] [ text "OPPONENT'S SHARED DECK · ORDER HIDDEN" ]
                        , ul [] (List.map (\card -> li [] [ text (card.name ++ " · " ++ rarityToString card.rarity) ]) model.battleOpponentDeck)
                        ]
                , if List.isEmpty model.prizeOutbox then
                    text ""

                  else
                    div [ class "outbox-notice" ]
                        [ p [] [ text (String.fromInt (List.length model.prizeOutbox) ++ " prize transfer(s) awaiting confirmation.") ]
                        , p [ class "muted small" ] [ text "Reconnect to the same player in Trading to retry safely; the queued card stays removed until delivery is confirmed." ]
                        ]
                ]
            ]
        , viewBattleResult model
        ]


viewBattleCardChoice : Model -> Card -> Html Msg
viewBattleCardChoice model card =
    let
        selectedIndex =
            model.battleSelection
                |> List.indexedMap Tuple.pair
                |> List.filter (\( _, id ) -> id == card.id)
                |> List.head

        isSelected =
            selectedIndex /= Nothing

        unavailable =
            not isSelected && List.length model.battleSelection >= 6
    in
    article
        [ class
            ((if isSelected then
                "battle-choice selected "

              else
                "battle-choice "
             )
                ++ "rarity-"
                ++ String.toLower (rarityToString card.rarity)
            )
        ]
        [ button
            [ class "battle-choice-main"
            , onClick (ToggleBattleCard card.id)
            , disabled (battleLocked model || unavailable)
            ]
            [ if isSelected then
                span [ class "battle-slot-number" ] [ text (String.fromInt (Maybe.withDefault ( 0, "" ) selectedIndex |> Tuple.first |> (+) 1)) ]

              else
                span [ class "battle-choice-mark" ] [ text "+" ]
            , div [ class "battle-choice-copy" ]
                [ h4 [] [ text card.name ]
                , span [ class "rarity-label" ] [ text (rarityToString card.rarity ++ " · " ++ String.fromInt (rarityCost card.rarity) ++ " cost") ]
                , span [ class "battle-choice-stats" ]
                    [ text
                        ("HP " ++ String.fromInt card.stats.health
                            ++ " · ATK " ++ String.fromInt card.stats.attack
                            ++ " · DEF " ++ String.fromInt card.stats.defense
                            ++ " · SPA " ++ String.fromInt card.stats.specialAttack
                            ++ " · SPDEF " ++ String.fromInt card.stats.specialDefense
                            ++ " · SPE " ++ String.fromInt card.stats.speed
                        )
                    ]
                ]
            ]
        , case selectedIndex of
            Nothing ->
                text ""

            Just ( index, _ ) ->
                div [ class "battle-order-actions" ]
                    [ button [ class "order-button", onClick (MoveBattleCard card.id -1), disabled (battleLocked model || index == 0), title "Move this card earlier" ] [ text "↑" ]
                    , button [ class "order-button", onClick (MoveBattleCard card.id 1), disabled (battleLocked model || index == List.length model.battleSelection - 1), title "Move this card later" ] [ text "↓" ]
                    ]
        ]


battlePhaseLabel : BattlePhase -> String
battlePhaseLabel phase =
    case phase of
        BattleIdle ->
            "Ready when you are"

        BattlePreparing ->
            "Creating a secure seed commitment..."

        BattleCommitted ->
            "Waiting for both deck commitments"

        BattleRevealing ->
            "Verifying the revealed slot orders"

        BattleResolving ->
            "Resolving six seeded duels"

        BattleWaitingForResult ->
            "Waiting for the opponent's result check"

        BattleWaitingForPrize ->
            "Victory verified · waiting for the prize"

        BattleWon ->
            "Victory · prize received"

        BattleLost ->
            "Defeat · prize queued for delivery"

        BattleDrawn ->
            "Draw · no card changed hands"

        BattleAborted ->
            "Battle stopped safely"


battlePhaseDescription : Model -> String
battlePhaseDescription model =
    case model.battlePhase of
        BattleIdle ->
            "No battle is active. Both devices must be connected and use the same rule version."

        BattlePreparing ->
            "Generating a private random seed and commitment on this device."

        BattleCommitted ->
            "Decks and commitments are exchanged before either slot order is revealed."

        BattleRevealing ->
            "Both devices verify the opponent's seed, nonce, and committed order."

        BattleResolving ->
            "Both devices run the same deterministic damage and speed rules."

        BattleWaitingForResult ->
            "The local result is ready; the prize is blocked until hashes match."

        BattleWaitingForPrize ->
            "Your result is verified. The losing device will transfer one card."

        BattleWon ->
            "The battle and prize transfer have both been confirmed."

        BattleLost ->
            "Your card is safely held in the outbox until the opponent confirms receipt."

        BattleDrawn ->
            "The battle was tied after speed tiebreakers. No prize is awarded."

        BattleAborted ->
            "No prize was transferred. Correct the issue and start a fresh battle."


viewBattleResult : Model -> Html Msg
viewBattleResult model =
    case model.battleResult of
        Nothing ->
            text ""

        Just result ->
            let
                localScore =
                    if model.battleLocalIsA then
                        result.scoreA

                    else
                        result.scoreB

                opponentScore =
                    if model.battleLocalIsA then
                        result.scoreB

                    else
                        result.scoreA

                localWinner =
                    (result.winner == "A" && model.battleLocalIsA)
                        || (result.winner == "B" && not model.battleLocalIsA)

                localDeckCards =
                    battleDeck model
            in
            section [ class "battle-result panel" ]
                [ div [ class "section-heading" ]
                    [ div []
                        [ p [ class "eyebrow" ] [ text "VERIFIED BATTLE RESULT" ]
                        , h3 [] [ text (if result.winner == "draw" then "A hard-fought draw" else if localWinner then "Victory" else "Defeat") ]
                        ]
                    , span [ class "battle-score" ] [ text (formatBattleScore localScore ++ " — " ++ formatBattleScore opponentScore) ]
                    ]
                , p [ class "muted small" ]
                    [ text ("Team speed: " ++ String.fromInt (if model.battleLocalIsA then result.speedA else result.speedB)
                        ++ " vs "
                        ++ String.fromInt (if model.battleLocalIsA then result.speedB else result.speedA)
                    )
                    ]
                , div [ class "duel-results" ]
                    (List.indexedMap
                        (\index duel ->
                            let
                                localDuelWon =
                                    (duel.winner == "A" && model.battleLocalIsA)
                                        || (duel.winner == "B" && not model.battleLocalIsA)

                                duelLabel =
                                    if duel.winner == "draw" then
                                        "Draw"

                                    else if localDuelWon then
                                        "Win"

                                    else
                                        "Loss"

                                localHp =
                                    if model.battleLocalIsA then
                                        duel.hpA

                                    else
                                        duel.hpB

                                localDuelScore =
                                    if model.battleLocalIsA then
                                        duel.scoreA

                                    else
                                        duel.scoreB

                                opponentHp =
                                    if model.battleLocalIsA then
                                        duel.hpB

                                    else
                                        duel.hpA

                                cardName =
                                    localDeckCards
                                        |> List.drop index
                                        |> List.head
                                        |> Maybe.map .name
                                        |> Maybe.withDefault ("Slot " ++ String.fromInt (index + 1))
                            in
                            div [ class ("duel-result duel-" ++ String.toLower duelLabel) ]
                                [ span [ class "duel-slot" ] [ text (String.fromInt (index + 1)) ]
                                , div [ class "duel-result-copy" ]
                                    [ strong [] [ text cardName ]
                                    , span [] [ text (duelLabel ++ " · " ++ formatBattleScore localDuelScore ++ " pts · " ++ String.fromInt duel.rounds ++ " rounds") ]
                                    ]
                                , span [ class "duel-hp" ] [ text (String.fromInt localHp ++ " : " ++ String.fromInt opponentHp ++ " HP") ]
                                ]
                        )
                        result.duels
                    )
                ]


formatBattleScore : Float -> String
formatBattleScore score =
    toFloat (round (score * 100)) / 100
        |> String.fromFloat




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

        matchingTrade =
            model.tradeOutbox
                |> List.filter (\entry -> entry.card.id == card.id)
                |> List.head

        queuedForAnotherPlayer =
            matchingTrade
                |> Maybe.map
                    (\entry ->
                        case model.connectedDevice of
                            Just device ->
                                device.id /= entry.peerId

                            Nothing ->
                                True
                    )
                |> Maybe.withDefault False

        battleCardLocked =
            battleLocked model && List.member card.id model.battleSelection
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
                        , viewStat "SP. ATK" card.stats.specialAttack
                        , viewStat "SP. DEF" card.stats.specialDefense
                        , viewStat "SPEED" card.stats.speed
                        ]
                    , p [ class "muted small" ] [ text ("Dismiss value: " ++ String.fromInt (tokensForRarity card.rarity) ++ " tokens") ]
                    , div [ class "modal-actions" ]
                        [ button
                            [ class "button button-quiet"
                            , onClick (DiscardCard card.id)
                            , disabled (isPending || battleCardLocked)
                            , title ("Dismiss for " ++ String.fromInt (tokensForRarity card.rarity) ++ " tokens")
                            ]
                            [ text ("Dismiss +" ++ String.fromInt (tokensForRarity card.rarity) ++ " ✧") ]
                        , button
                            [ class "button button-outline"
                            , onClick (OfferCard card.id)
                            , disabled (model.connectedDevice == Nothing || model.pendingTradeId /= Nothing || battleCardLocked || queuedForAnotherPlayer)
                            ]
                            [ text
                                (if isPending then
                                    "Sending..."

                                 else if queuedForAnotherPlayer then
                                    "Queued for other player"

                                 else if matchingTrade /= Nothing then
                                    "Retry trade"

                                 else
                                    "Trade"
                                )
                            ]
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
