port module Main exposing (main)

import Browser
import Html exposing (Html, article, button, div, h1, h2, h3, h4, header, img, label, li, main_, nav, option, p, section, select, span, strong, text, ul)
import Html.Attributes exposing (alt, attribute, class, disabled, selected, src, title, value)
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
    | StatsTab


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


type alias PlayerStats =
    { packsDrawn : Int
    , cardsDrawn : Int
    , battlesPlayed : Int
    , battlesWon : Int
    , battlesLost : Int
    , battlesDrawn : Int
    , tradesCompleted : Int
    , cardsTraded : Int
    }


type alias PendingCardTransfer =
    { transactionId : String
    , peerId : String
    , card : Card
    }


type TradePhase
    = AwaitingOfferResponse
    | ChoosingReturnCards
    | AwaitingTradeCommit
    | ReviewingTrade
    | AwaitingTradeReceipt
    | AwaitingTradeCancellation


type alias TradeSession =
    { transactionId : String
    , peerId : String
    , localCards : List Card
    , remoteCards : List Card
    , phase : TradePhase
    }


type alias TradeCommit =
    { version : Int
    , transactionId : String
    , offeredIds : List String
    , returnIds : List String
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
    , stats : PlayerStats
    , starterPackClaimed : Bool
    , lastDrawTime : Int
    , currentTime : Int
    , nextCardId : Int
    , savedStateLoaded : Bool
    , drawPending : Bool
    , lastDrawn : List Card
    , recentDrawExpanded : Bool
    , discoveredDevices : List Device
    , connectedDevice : Maybe Device
    , connectionStatus : String
    , advertisingStatus : String
    , playerName : String
    , scanning : Bool
    , tradeSelection : List String
    , tradeSession : Maybe TradeSession
    , pendingTradeId : Maybe String
    , log : List String
    , activeTab : Tab
    , battleGuideOpen : Bool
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
    , battlePrize : Maybe BattleCard
    , battleLocalDeck : List BattleCard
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


firstPackCardCount : Int
firstPackCardCount =
    10


cardsPerDrawFor : Model -> Int
cardsPerDrawFor model =
    if not model.starterPackClaimed then
        firstPackCardCount

    else
        cardsPerDraw


defaultPlayerName : String
defaultPlayerName =
    "Card Player"


maxAdvertisingNameBytes : Int
maxAdvertisingNameBytes =
    12


emptyPlayerStats : PlayerStats
emptyPlayerStats =
    { packsDrawn = 0
    , cardsDrawn = 0
    , battlesPlayed = 0
    , battlesWon = 0
    , battlesLost = 0
    , battlesDrawn = 0
    , tradesCompleted = 0
    , cardsTraded = 0
    }


recordPackDraw : Int -> PlayerStats -> PlayerStats
recordPackDraw cardCount stats =
    { stats
        | packsDrawn = stats.packsDrawn + 1
        , cardsDrawn = stats.cardsDrawn + cardCount
    }


recordTrade : Int -> PlayerStats -> PlayerStats
recordTrade cardsExchanged stats =
    { stats
        | tradesCompleted = stats.tradesCompleted + 1
        , cardsTraded = stats.cardsTraded + cardsExchanged
    }


tokensForDraw : Int
tokensForDraw =
    10


battleRuleVersion : Int
battleRuleVersion =
    3


init : Encode.Value -> ( Model, Cmd Msg )
init flags =
    let
        model =
            decodeSavedState flags
    in
    ( model
    , Task.perform ClockInitialized Time.now
    )


cardPool : List CardTemplate
cardPool =
    [ CardTemplate "Shuzz the Poet" Common (Stats 70 50 40 50 50 70) (Just "cards/shuzz_the_poet_sketch.jpeg")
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
            750

        Uncommon ->
            180

        Rare ->
            50

        Epic ->
            18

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


selectedTradeCards : Model -> List Card
selectedTradeCards model =
    cardsFromIds model.tradeSelection model.collection


cardsFromIds : List String -> List Card -> List Card
cardsFromIds cardIds collection =
    List.filterMap
        (\cardId ->
            collection
                |> List.filter (\card -> card.id == cardId)
                |> List.head
        )
        cardIds


allDistinct : List comparable -> Bool
allDistinct values =
    case values of
        [] ->
            True

        first :: rest ->
            not (List.member first rest) && allDistinct rest


tradeCardsValid : List Card -> Bool
tradeCardsValid cards =
    not (List.isEmpty cards)
        && allDistinct (List.map .id cards)
        && List.all (\card -> List.isEmpty (validateBattleCard (battleCardFrom card))) cards


tradeCardsAvailable : Model -> List Card -> Bool
tradeCardsAvailable model cards =
    List.all
        (\card ->
            List.any (\owned -> owned.id == card.id && owned == card) model.collection
                && not (battleLocked model && List.member card.id model.battleSelection)
                && not (List.any (\entry -> entry.card.id == card.id) model.tradeOutbox)
        )
        cards


cardNames : List Card -> String
cardNames cards =
    cards
        |> List.map .name
        |> String.join ", "


utf8ByteLength : String -> Int
utf8ByteLength value =
    value
        |> String.toList
        |> List.map
            (\character ->
                let
                    code =
                        Char.toCode character
                in
                if code <= 127 then
                    1

                else if code <= 2047 then
                    2

                else if code <= 65535 then
                    3

                else
                    4
            )
        |> List.sum


tradePacketForCards : String -> String -> List Card -> Encode.Value
tradePacketForCards packetType transactionId cards =
    Encode.object
        [ ( "t", Encode.string packetType )
        , ( "v", Encode.int battleRuleVersion )
        , ( "x", Encode.string transactionId )
        , ( "c", Encode.list encodeTradeCard cards )
        ]


tradePacketFits : Encode.Value -> Bool
tradePacketFits packet =
    let
        byteLength =
            packet
                |> Encode.encode 0
                |> utf8ByteLength
    in
    byteLength <= 512


tradeTransactionId : Model -> String
tradeTransactionId model =
    "exchange-"
        ++ String.fromInt model.currentTime
        ++ "-"
        ++ String.fromInt (List.length model.log)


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
    | ToggleRecentDraw
    | DiscardCard String
    | Tick Time.Posix
    | ClockInitialized Time.Posix
    | ScanDevices
    | ScanUpdated Decode.Value
    | DeviceFound Decode.Value
    | ConnectToDevice String
    | DisconnectFromPlayer
    | ConnectionUpdated Decode.Value
    | StartAdvertising
    | SetAdvertisingName String
    | ApplyAdvertisingName
    | AdvertisingUpdated Decode.Value
    | OfferCard String
    | ToggleTradeCard String
    | StartTrade
    | SendTradeCounter
    | ConfirmTrade
    | CancelTrade
    | TradeUpdated Decode.Value
    | DataReceived Decode.Value
    | StateLoaded Decode.Value
    | ChangeTab Tab
    | ToggleBattleGuide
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
    model.savedStateLoaded
        && model.currentTime > 0
        && not model.drawPending
        && (not model.starterPackClaimed
                || remainingCooldownMs model == 0
                || model.tokens >= tokensForDraw
           )


update : Msg -> Model -> ( Model, Cmd Msg )
update msg model =
    case msg of
        RequestDraw ->
            if canDraw model then
                ( { model | drawPending = True }
                , Random.generate GotCards (Random.list (cardsPerDrawFor model) (cardGenerator model.cardCatalog))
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
                    model.starterPackClaimed && remainingCooldownMs model > 0

                newModel =
                    { model
                        | collection = cards ++ model.collection
                        , stats = recordPackDraw (List.length cards) model.stats
                        , starterPackClaimed = True
                        , lastDrawn = cards
                        , recentDrawExpanded = True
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

        ToggleRecentDraw ->
            ( { model | recentDrawExpanded = not model.recentDrawExpanded }, Cmd.none )

        DiscardCard cardId ->
            if (battleLocked model && List.member cardId model.battleSelection)
                || (model.tradeSession
                        |> Maybe.map (\session -> List.any (\card -> card.id == cardId) session.localCards)
                        |> Maybe.withDefault False
                   ) then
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
                            , battleSelection = List.filter ((/=) cardId) model.battleSelection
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

        DisconnectFromPlayer ->
            case model.connectedDevice of
                Just device ->
                    ( { model
                        | connectionStatus = "Disconnecting..."
                        , log = ("Disconnecting from " ++ device.name ++ "...") :: model.log
                      }
                    , disconnectDevice device.id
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

                        retryTradeSession =
                            case ( connection.connected, model.tradeSession ) of
                                ( True, Just session ) ->
                                    if session.peerId /= connection.deviceId then
                                        Cmd.none

                                    else
                                        case session.phase of
                                            AwaitingOfferResponse ->
                                                sendTradePacket session.peerId session.transactionId (tradeOfferPacket session)

                                            AwaitingTradeCommit ->
                                                sendTradePacket session.peerId session.transactionId (tradeCounterPacket session)

                                            AwaitingTradeReceipt ->
                                                sendTradePacket session.peerId session.transactionId (tradeCommitPacket session)

                                            AwaitingTradeCancellation ->
                                                sendTradePacket session.peerId session.transactionId (tradeCancelPacket session.transactionId)

                                            _ ->
                                                Cmd.none

                                _ ->
                                    Cmd.none

                        recoverBattle =
                            if connection.connected && model.battlePeerId == Just connection.deviceId then
                                battleRecoveryPackets model
                                    |> List.map (sendBattlePacket (Just connection.deviceId))
                                    |> Cmd.batch

                            else
                                Cmd.none

                        announcePlayerName =
                            if connection.connected then
                                sendBattlePacket (Just connection.deviceId) (playerNamePacket model.playerName)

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
                    , Cmd.batch [ retryPrizeOutbox, retryTradeOutbox, retryTradeSession, recoverBattle, announcePlayerName ]
                    )

                Err _ ->
                    ( model, Cmd.none )

        StartAdvertising ->
            ( { model | advertisingStatus = "Starting..." }, startAdvertising model.playerName )

        SetAdvertisingName name ->
            if utf8ByteLength name > maxAdvertisingNameBytes then
                ( { model | log = "Advertising names must fit within 12 UTF-8 bytes." :: model.log }, Cmd.none )

            else
                ( { model | playerName = name }, Cmd.none )

        ApplyAdvertisingName ->
            let
                name =
                    String.trim model.playerName
            in
            if String.isEmpty name then
                ( { model | log = "Enter a non-empty advertising name." :: model.log }, Cmd.none )

            else
                let
                    updated =
                        { model | playerName = name, advertisingStatus = "Updating..." }
                in
                ( updated
                , Cmd.batch
                    [ saveState (encodeState updated)
                    , startAdvertising name
                    ]
                )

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
            update (ToggleTradeCard cardId) model

        ToggleTradeCard cardId ->
            let
                canChoose =
                    model.tradeSession
                        |> Maybe.map (\session -> session.phase == ChoosingReturnCards)
                        |> Maybe.withDefault True

                isOwned =
                    List.any (\card -> card.id == cardId) model.collection

                isLocked =
                    battleLocked model && List.member cardId model.battleSelection

                isInLegacyOutbox =
                    List.any (\entry -> entry.card.id == cardId) model.tradeOutbox

                selection =
                    if List.member cardId model.tradeSelection then
                        List.filter ((/=) cardId) model.tradeSelection

                    else
                        model.tradeSelection ++ [ cardId ]

                candidateCards =
                    cardsFromIds selection model.collection

                candidatePacket =
                    case model.tradeSession of
                        Just session ->
                            tradePacketForCards "tradeCounter" session.transactionId candidateCards

                        Nothing ->
                            tradePacketForCards "tradeOffer" (tradeTransactionId model) candidateCards

                candidatePacketsFit =
                    tradePacketFits candidatePacket
                        && (case model.tradeSession of
                                Just session ->
                                    tradePacketFits (tradeCommitPacket { session | localCards = candidateCards })

                                Nothing ->
                                    True
                           )
            in
            if not canChoose || not isOwned || isLocked || isInLegacyOutbox then
                ( model, Cmd.none )

            else if not (List.member cardId model.tradeSelection) && not candidatePacketsFit then
                ( { model | log = "That card would make a Bluetooth trade message exceed the 512-byte limit. Remove cards or shorten their names, IDs, or artwork paths." :: model.log }, Cmd.none )

            else
                ( { model | tradeSelection = selection, selectedCardId = Nothing }, Cmd.none )

        StartTrade ->
            let
                cards =
                    selectedTradeCards model
            in
            case ( model.connectedDevice, model.tradeSession ) of
                ( Just peer, Nothing ) ->
                    if List.length cards /= List.length model.tradeSelection
                        || not (tradeCardsValid cards)
                        || not (tradeCardsAvailable model cards) then
                        ( { model | log = "Choose one or more available cards to offer." :: model.log }, Cmd.none )

                    else
                        let
                            session =
                                { transactionId = tradeTransactionId model
                                , peerId = peer.id
                                , localCards = cards
                                , remoteCards = []
                                , phase = AwaitingOfferResponse
                                }

                            updated =
                                { model
                                    | tradeSession = Just session
                                    , tradeSelection = []
                                    , log = ("Proposed " ++ cardNames cards ++ " to " ++ peer.name ++ ".") :: model.log
                                }
                        in
                        if not (tradePacketFits (tradeOfferPacket session)) then
                            ( { model | log = "This Bluetooth offer exceeds the 512-byte limit. Remove cards or shorten their names and artwork paths." :: model.log }, Cmd.none )

                        else
                            ( updated
                            , Cmd.batch
                                [ saveState (encodeState updated)
                                , sendTradePacket peer.id session.transactionId (tradeOfferPacket session)
                                ]
                            )

                _ ->
                    ( { model | log = "Connect to a player before proposing a card exchange." :: model.log }, Cmd.none )

        SendTradeCounter ->
            let
                cards =
                    selectedTradeCards model
            in
            case ( model.tradeSession, model.connectedDevice ) of
                ( Just session, Just peer ) ->
                    if session.phase /= ChoosingReturnCards
                        || session.peerId /= peer.id
                        || List.length cards /= List.length model.tradeSelection
                        || not (tradeCardsValid cards)
                        || not (tradeCardsAvailable model cards) then
                        ( { model | log = "Choose one or more available cards to offer in return." :: model.log }, Cmd.none )

                    else
                        let
                            updatedSession =
                                { session | localCards = cards, phase = AwaitingTradeCommit }

                            updated =
                                { model
                                    | tradeSession = Just updatedSession
                                    , tradeSelection = []
                                    , log = ("Offered " ++ cardNames cards ++ " in return. Waiting for confirmation.") :: model.log
                                }
                        in
                        if not (tradePacketFits (tradeCounterPacket updatedSession)) then
                            ( { model | log = "This Bluetooth return offer exceeds the 512-byte limit. Remove cards or shorten their names and artwork paths." :: model.log }, Cmd.none )

                        else if not (tradePacketFits (tradeCommitPacket updatedSession)) then
                            ( { model | log = "This exchange would make its confirmation exceed the Bluetooth limit. Remove cards or shorten their IDs." :: model.log }, Cmd.none )

                        else
                            ( updated
                            , Cmd.batch
                                [ saveState (encodeState updated)
                                , sendTradePacket peer.id session.transactionId (tradeCounterPacket updatedSession)
                                ]
                            )

                _ ->
                    ( { model | log = "Reconnect to the player before sending your return offer." :: model.log }, Cmd.none )

        ConfirmTrade ->
            case ( model.tradeSession, model.connectedDevice ) of
                ( Just session, Just peer ) ->
                    if session.phase /= ReviewingTrade || session.peerId /= peer.id then
                        ( model, Cmd.none )

                    else
                        let
                            updatedSession =
                                { session | phase = AwaitingTradeReceipt }

                            updated =
                                { model
                                    | tradeSession = Just updatedSession
                                    , log = "Both players agreed. Completing the card exchange..." :: model.log
                                }
                        in
                        ( updated
                        , Cmd.batch
                            [ saveState (encodeState updated)
                            , sendTradePacket peer.id session.transactionId (tradeCommitPacket session)
                            ]
                        )

                _ ->
                    ( { model | log = "Reconnect to the player before confirming this exchange." :: model.log }, Cmd.none )

        CancelTrade ->
            case model.tradeSession of
                Just session ->
                    if session.phase == AwaitingTradeReceipt then
                        ( { model | log = "This exchange is already being completed; reconnect to finish it." :: model.log }, Cmd.none )

                    else
                        let
                            pendingCancellation =
                                { session | phase = AwaitingTradeCancellation }

                            updated =
                                { model
                                    | tradeSession = Just pendingCancellation
                                    , tradeSelection = []
                                    , log = "Cancellation requested. The exchange will stay pending until the other player confirms it." :: model.log
                                }

                            cancelCmd =
                                case model.connectedDevice of
                                    Just peer ->
                                        if peer.id == session.peerId then
                                            sendTradePacket peer.id session.transactionId (tradeCancelPacket session.transactionId)

                                        else
                                            Cmd.none

                                    Nothing ->
                                        Cmd.none
                        in
                        ( updated, Cmd.batch [ saveState (encodeState updated), cancelCmd ] )

                Nothing ->
                    ( { model | tradeSelection = [] }, Cmd.none )

        TradeUpdated value ->
            case Decode.decodeValue tradeResultDecoder value of
                Ok ( requestId, succeeded, status ) ->
                    let
                        message =
                            if model.pendingTradeId == Just requestId && succeeded then
                                status ++ " Waiting for the other device to confirm."

                            else
                                status
                    in
                    ( { model
                        | pendingTradeId =
                            if model.pendingTradeId == Just requestId then
                                Nothing

                            else
                                model.pendingTradeId
                        , log =
                            if succeeded && model.pendingTradeId /= Just requestId then
                                model.log

                            else
                                message :: model.log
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
                , stats = saved.stats
                , starterPackClaimed = saved.starterPackClaimed
                , savedStateLoaded = True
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
                , tradeSession = saved.tradeSession
                , pendingTradeId = saved.tradeOutbox |> List.head |> Maybe.map (.card >> .id)
                , playerName = saved.playerName
              }
            , startAdvertising saved.playerName
            )

        ChangeTab tab ->
            ( { model | activeTab = tab, selectedCardId = Nothing }, Cmd.none )

        ToggleBattleGuide ->
            ( { model | battleGuideOpen = not model.battleGuideOpen }, Cmd.none )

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
            if battleLocked model
                || (model.tradeSession
                        |> Maybe.map (\session -> List.any (\card -> card.id == cardId) session.localCards)
                        |> Maybe.withDefault False
                   )
                || not (List.any (\card -> card.id == cardId) model.collection) then
                ( model, Cmd.none )

            else
                let
                    currentSelection =
                        validBattleSelection model

                    selection =
                        if List.member cardId currentSelection then
                            List.filter ((/=) cardId) currentSelection

                        else if List.length currentSelection < 6 then
                            currentSelection ++ [ cardId ]

                        else
                            currentSelection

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
                        moveSelectedCard cardId offset (validBattleSelection model)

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

            else if model.tradeSession /= Nothing then
                ( { model | battleError = "Finish or cancel the card exchange before starting a battle." }, Cmd.none )

            else if battleLocked model || model.battlePhase == BattlePreparing then
                ( model, Cmd.none )

            else if not (List.isEmpty deckErrors) then
                ( { model | battleError = String.join " " deckErrors }, Cmd.none )

            else
                let
                    normalizedModel =
                        { model | battleSelection = validBattleSelection model }

                    fresh =
                        resetBattleSession normalizedModel

                    peerId =
                        normalizedModel.connectedDevice |> Maybe.map .id

                    ready =
                        { fresh
                            | battlePhase = BattlePreparing
                            , battleError = ""
                            , battlePeerId = peerId
                            , battleLocalDeck = battleDeck normalizedModel
                        }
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
        , battlePrize = Nothing
        , battleLocalDeck = []
        , battleLocalResultHash = Nothing
        , battleRemoteResultHash = Nothing
        , battleFinalized = False
        , battleLocalIsA = False
        }


resetFinishedBattleForIncoming : Model -> Model
resetFinishedBattleForIncoming model =
    case model.battlePhase of
        BattleWon ->
            resetBattleSession model

        BattleLost ->
            resetBattleSession model

        BattleDrawn ->
            resetBattleSession model

        BattleAborted ->
            resetBattleSession model

        _ ->
            model


localDeckPacket : Model -> Encode.Value
localDeckPacket model =
    Encode.object
        [ ( "t", Encode.string "deck" )
        , ( "v", Encode.int battleRuleVersion )
        , ( "d"
          , battleDeck model
                |> List.sortBy .id
                |> Encode.list encodeBattleCardPacket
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


tradeOfferPacket : TradeSession -> Encode.Value
tradeOfferPacket session =
    tradePacketForCards "tradeOffer" session.transactionId session.localCards


tradeCounterPacket : TradeSession -> Encode.Value
tradeCounterPacket session =
    tradePacketForCards "tradeCounter" session.transactionId session.localCards


tradeCommitPacket : TradeSession -> Encode.Value
tradeCommitPacket session =
    Encode.object
        [ ( "t", Encode.string "tradeCommit" )
        , ( "v", Encode.int battleRuleVersion )
        , ( "x", Encode.string session.transactionId )
        , ( "a", Encode.list Encode.string (List.map .id session.localCards) )
        , ( "b", Encode.list Encode.string (List.map .id session.remoteCards) )
        ]


tradeCancelPacket : String -> Encode.Value
tradeCancelPacket transactionId =
    Encode.object
        [ ( "t", Encode.string "tradeCancel" )
        , ( "v", Encode.int battleRuleVersion )
        , ( "x", Encode.string transactionId )
        ]


tradeCancelAckPacket : String -> Encode.Value
tradeCancelAckPacket transactionId =
    Encode.object
        [ ( "t", Encode.string "tradeCancelAck" )
        , ( "v", Encode.int battleRuleVersion )
        , ( "x", Encode.string transactionId )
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
        "hello" ->
            receivePlayerName value model

        "deck" ->
            let
                incomingModel =
                    resetFinishedBattleForIncoming model
            in
            case Decode.decodeValue battleDeckPacketDecoder value of
                Ok ( version, deck ) ->
                    if version /= battleRuleVersion then
                        abortBattle "The opponent uses a different battle rule version." incomingModel

                    else
                        let
                            errors =
                                validateBattleDeck deck
                        in
                        if not (List.isEmpty errors) then
                            abortBattle ("The opponent's deck is invalid: " ++ String.join " " errors) incomingModel

                        else if not (List.isEmpty incomingModel.battleOpponentDeck) && incomingModel.battleOpponentDeck /= deck then
                            abortBattle "The opponent changed their deck after sharing it." incomingModel

                        else
                            maybeVerifyRemoteReveal
                                { incomingModel
                                    | battleOpponentDeck = deck
                                    , battleError = ""
                                }

                Err _ ->
                    abortBattle "The opponent sent an unreadable battle deck." incomingModel

        "commit" ->
            let
                incomingModel =
                    resetFinishedBattleForIncoming model
            in
            case Decode.decodeValue battleCommitPacketDecoder value of
                Ok ( version, commitment ) ->
                    if version /= battleRuleVersion then
                        abortBattle "The opponent uses a different battle rule version." incomingModel

                    else if String.length commitment /= 64 then
                        abortBattle "The opponent sent a malformed battle commitment." incomingModel

                    else
                        let
                            updated =
                                { incomingModel
                                    | battleRemoteCommit = Just commitment
                                    , battlePhase =
                                        if incomingModel.battlePhase == BattleIdle then
                                            BattleCommitted

                                        else
                                            incomingModel.battlePhase
                                }

                            ( withReveal, revealCmd ) =
                                sendLocalRevealIfReady updated

                            ( ready, verifyCmd ) =
                                maybeVerifyRemoteReveal withReveal
                        in
                        ( ready, Cmd.batch [ revealCmd, verifyCmd ] )

                Err _ ->
                    abortBattle "The opponent sent an unreadable battle commitment." incomingModel

        "reveal" ->
            let
                incomingModel =
                    resetFinishedBattleForIncoming model
            in
            if incomingModel.battleRemoteReveal /= Nothing then
                ( incomingModel, Cmd.none )

            else
                maybeVerifyRemoteReveal { incomingModel | battleRemoteReveal = Just value }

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

        "tradeOffer" ->
            receiveTradeOffer value model

        "tradeCounter" ->
            receiveTradeCounter value model

        "tradeCommit" ->
            receiveTradeCommit value model

        "tradeCancel" ->
            receiveTradeCancel value model

        "tradeCancelAck" ->
            receiveTradeCancelAck value model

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


playerNamePacket : String -> Encode.Value
playerNamePacket name =
    Encode.object
        [ ( "t", Encode.string "hello" )
        , ( "v", Encode.int battleRuleVersion )
        , ( "n", Encode.string name )
        ]


receivePlayerName : Decode.Value -> Model -> ( Model, Cmd Msg )
receivePlayerName value model =
    case Decode.decodeValue
        (Decode.map2 Tuple.pair
            (Decode.field "v" Decode.int)
            (Decode.field "n" Decode.string)
        )
        value
    of
        Ok ( version, name ) ->
            if version /= battleRuleVersion
                || String.isEmpty (String.trim name)
                || utf8ByteLength name > maxAdvertisingNameBytes then
                ( model, Cmd.none )

            else
                case model.connectedDevice of
                    Just peer ->
                        let
                            updatedPeer =
                                { peer | name = name }
                        in
                        ( { model
                            | connectedDevice = Just updatedPeer
                            , discoveredDevices =
                                List.map
                                    (\device ->
                                        if device.id == peer.id then
                                            { device | name = name }

                                        else
                                            device
                                    )
                                    model.discoveredDevices
                          }
                        , Cmd.none
                        )

                    Nothing ->
                        ( model, Cmd.none )

        Err _ ->
            ( model, Cmd.none )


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
                            , stats = recordTrade 1 model.stats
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
                                        , battlePrize = Just (battleCardFrom receivedCard)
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
                            , stats = recordTrade 1 model.stats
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


receiveTradeOffer : Decode.Value -> Model -> ( Model, Cmd Msg )
receiveTradeOffer value model =
    case Decode.decodeValue tradeCardListPacketDecoder value of
        Ok ( version, transactionId, offeredCards ) ->
            case model.connectedDevice of
                Nothing ->
                    ( { model | log = "A card exchange offer arrived without an active player connection." :: model.log }, Cmd.none )

                Just peer ->
                    case model.tradeSession of
                        Just session ->
                            if session.transactionId == transactionId && session.peerId == peer.id then
                                ( model, Cmd.none )

                            else
                                ( { model | log = "Another card exchange is already in progress; the new offer was ignored." :: model.log }, Cmd.none )

                        Nothing ->
                            if version /= battleRuleVersion then
                                ( { model | log = "The player uses an unsupported card exchange version." :: model.log }, Cmd.none )

                            else if not (tradeCardsValid offeredCards) then
                                ( { model | log = "A card exchange offer had invalid or repeated cards and was rejected." :: model.log }, Cmd.none )

                            else
                                let
                                    session =
                                        { transactionId = transactionId
                                        , peerId = peer.id
                                        , localCards = []
                                        , remoteCards = offeredCards
                                        , phase = ChoosingReturnCards
                                        }

                                    updated =
                                        { model
                                            | tradeSession = Just session
                                            , tradeSelection = []
                                            , log = ("Trade offer received: " ++ cardNames offeredCards ++ ". Choose cards to exchange.") :: model.log
                                        }
                                in
                                ( updated, saveState (encodeState updated) )

        Err _ ->
            ( { model | log = "An unreadable card exchange offer was ignored." :: model.log }, Cmd.none )


receiveTradeCounter : Decode.Value -> Model -> ( Model, Cmd Msg )
receiveTradeCounter value model =
    case Decode.decodeValue tradeCardListPacketDecoder value of
        Ok ( version, transactionId, returnCards ) ->
            case ( model.connectedDevice, model.tradeSession ) of
                ( Just peer, Just session ) ->
                    if version == battleRuleVersion
                        && peer.id == session.peerId
                        && transactionId == session.transactionId
                        && (session.phase == ReviewingTrade || session.phase == AwaitingTradeReceipt)
                        && returnCards == session.remoteCards then
                        ( model, Cmd.none )

                    else if version /= battleRuleVersion
                        || peer.id /= session.peerId
                        || transactionId /= session.transactionId
                        || session.phase /= AwaitingOfferResponse then
                        ( { model | log = "A card exchange response did not match the pending offer." :: model.log }, Cmd.none )

                    else if not (tradeCardsValid returnCards) then
                        ( { model | log = "The return offer had invalid or repeated cards and was rejected." :: model.log }, Cmd.none )

                    else if not (tradePacketFits (tradeCommitPacket { session | remoteCards = returnCards })) then
                        let
                            updatedSession =
                                { session | phase = AwaitingTradeCancellation }

                            updated =
                                { model
                                    | tradeSession = Just updatedSession
                                    , log = "The complete exchange exceeds the Bluetooth confirmation limit. Cancelling it safely." :: model.log
                                }
                        in
                        ( updated
                        , Cmd.batch
                            [ saveState (encodeState updated)
                            , sendTradePacket peer.id transactionId (tradeCancelPacket transactionId)
                            ]
                        )

                    else
                        let
                            updatedSession =
                                { session | remoteCards = returnCards, phase = ReviewingTrade }

                            updated =
                                { model
                                    | tradeSession = Just updatedSession
                                    , log = ("Return offer received: " ++ cardNames returnCards ++ ". Review the full exchange.") :: model.log
                                }
                        in
                        ( updated, saveState (encodeState updated) )

                _ ->
                    ( { model | log = "A card exchange response arrived without its matching offer." :: model.log }, Cmd.none )

        Err _ ->
            ( { model | log = "An unreadable card exchange response was ignored." :: model.log }, Cmd.none )


receiveTradeCommit : Decode.Value -> Model -> ( Model, Cmd Msg )
receiveTradeCommit value model =
    case Decode.decodeValue tradeCommitPacketDecoder value of
        Ok commit ->
            if commit.version /= battleRuleVersion then
                ( { model | log = "The player uses an unsupported card exchange version." :: model.log }, Cmd.none )

            else if List.member commit.transactionId model.receivedTradeTransactions then
                ( model, sendBattlePacket (model.connectedDevice |> Maybe.map .id) (tradeAckPacket commit.transactionId) )

            else
                case ( model.connectedDevice, model.tradeSession ) of
                    ( Just peer, Just session ) ->
                        if peer.id /= session.peerId
                            || commit.transactionId /= session.transactionId
                            || session.phase /= AwaitingTradeCommit
                            || commit.offeredIds /= List.map .id session.remoteCards
                            || commit.returnIds /= List.map .id session.localCards then
                            ( { model | log = "The card exchange confirmation did not match the agreed cards." :: model.log }, Cmd.none )

                        else if not (tradeCardsValid session.remoteCards)
                            || not (tradeCardsValid session.localCards)
                            || not (tradeCardsAvailable model session.localCards) then
                            ( { model | log = "The agreed cards are no longer available; the exchange was not completed." :: model.log }, Cmd.none )

                        else
                            let
                                swapped =
                                    applyTradeCards commit.transactionId model session.localCards session.remoteCards

                                updated =
                                    { swapped
                                        | tradeSession = Nothing
                                        , tradeSelection = []
                                        , receivedTradeTransactions = commit.transactionId :: model.receivedTradeTransactions
                                        , log =
                                            ("Exchange complete: received "
                                                ++ cardNames session.remoteCards
                                                ++ " for "
                                                ++ cardNames session.localCards
                                                ++ "."
                                            )
                                                :: model.log
                                    }
                            in
                            ( updated
                            , Cmd.batch
                                [ saveState (encodeState updated)
                                , sendBattlePacket (Just peer.id) (tradeAckPacket commit.transactionId)
                                ]
                            )

                    _ ->
                        ( { model | log = "A card exchange confirmation arrived without its matching offer." :: model.log }, Cmd.none )

        Err _ ->
            ( { model | log = "An unreadable card exchange confirmation was ignored." :: model.log }, Cmd.none )


receiveTradeCancel : Decode.Value -> Model -> ( Model, Cmd Msg )
receiveTradeCancel value model =
    case Decode.decodeValue battleTransactionPacketDecoder value of
        Ok ( version, transactionId ) ->
            case model.connectedDevice of
                Just peer ->
                    if version /= battleRuleVersion then
                        ( model, Cmd.none )

                    else
                        case model.tradeSession of
                            Just session ->
                                if peer.id == session.peerId && transactionId == session.transactionId then
                                    if session.phase == AwaitingTradeReceipt then
                                        ( { model | log = "A cancel request arrived after the exchange was committed; reconnect to finish delivery." :: model.log }, Cmd.none )

                                    else
                                        let
                                            updated =
                                                { model
                                                    | tradeSession = Nothing
                                                    , tradeSelection = []
                                                    , log = "The other player cancelled the card exchange." :: model.log
                                                }
                                        in
                                        ( updated
                                        , Cmd.batch
                                            [ saveState (encodeState updated)
                                            , sendTradePacket peer.id transactionId (tradeCancelAckPacket transactionId)
                                            ]
                                        )

                                else
                                    ( model, sendTradePacket peer.id transactionId (tradeCancelAckPacket transactionId) )

                            Nothing ->
                                ( model, sendTradePacket peer.id transactionId (tradeCancelAckPacket transactionId) )

                Nothing ->
                    ( model, Cmd.none )

        Err _ ->
            ( { model | log = "An unreadable card exchange cancellation was ignored." :: model.log }, Cmd.none )


receiveTradeCancelAck : Decode.Value -> Model -> ( Model, Cmd Msg )
receiveTradeCancelAck value model =
    case Decode.decodeValue battleTransactionPacketDecoder value of
        Ok ( version, transactionId ) ->
            case ( model.connectedDevice, model.tradeSession ) of
                ( Just peer, Just session ) ->
                    if version /= battleRuleVersion
                        || peer.id /= session.peerId
                        || transactionId /= session.transactionId
                        || session.phase /= AwaitingTradeCancellation then
                        ( model, Cmd.none )

                    else
                        let
                            updated =
                                { model
                                    | tradeSession = Nothing
                                    , tradeSelection = []
                                    , log = "Card exchange cancellation confirmed. No cards changed hands." :: model.log
                                }
                        in
                        ( updated, saveState (encodeState updated) )

                _ ->
                    ( model, Cmd.none )

        Err _ ->
            ( { model | log = "An unreadable card exchange cancellation reply was ignored." :: model.log }, Cmd.none )


applyTradeCards : String -> Model -> List Card -> List Card -> Model
applyTradeCards transactionId model localCards remoteCards =
    let
        localIds =
            List.map .id localCards

        remaining =
            List.filter (\card -> not (List.member card.id localIds)) model.collection

        imported =
            importTradeCards transactionId remaining remoteCards

        importTradeCards id existing cards =
            let
                addCards remainingCards accumulated =
                    case remainingCards of
                        [] ->
                            accumulated

                        card :: rest ->
                            let
                                occupied =
                                    existing ++ accumulated

                                cardId =
                                    if List.any (\owned -> owned.id == card.id) occupied then
                                        uniqueTradeCardId ("exchange-" ++ id ++ "-" ++ card.id) occupied

                                    else
                                        card.id
                            in
                            addCards rest (accumulated ++ [ { card | id = cardId } ])

                uniqueTradeCardId candidate occupied =
                    if List.any (\owned -> owned.id == candidate) occupied then
                        uniqueTradeCardId (candidate ++ "-copy") occupied

                    else
                        candidate
            in
            addCards cards []

    in
    { model
        | collection = imported ++ remaining
        , battleSelection =
            List.filter (\cardId -> not (List.member cardId localIds)) model.battleSelection
        , stats = recordTrade (List.length localCards + List.length remoteCards) model.stats
        , lastDrawn =
            imported
                ++ List.filter (\card -> not (List.member card.id localIds)) model.lastDrawn
        , selectedCardId =
            if model.selectedCardId |> Maybe.map (\cardId -> List.member cardId localIds) |> Maybe.withDefault False then
                Nothing

            else
                model.selectedCardId
    }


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
                                    , battleSelection = List.filter ((/=) entry.card.id) model.battleSelection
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
                                    , stats = recordTrade 1 model.stats
                                    , log = ("Trade confirmed: " ++ entry.card.name ++ " was delivered.") :: model.log
                                }
                        in
                        ( updated, saveState (encodeState updated) )

                Nothing ->
                    case model.tradeSession of
                        Just session ->
                            if version /= battleRuleVersion
                                || transactionId /= session.transactionId
                                || session.phase /= AwaitingTradeReceipt
                                || (model.connectedDevice |> Maybe.map .id) /= Just session.peerId then
                                ( model, Cmd.none )

                            else if not (tradeCardsAvailable model session.localCards)
                                || not (tradeCardsValid session.remoteCards) then
                                ( { model | log = "The agreed cards are no longer available; reconnect and resolve this exchange." :: model.log }, Cmd.none )

                            else
                                let
                                    swapped =
                                        applyTradeCards transactionId model session.localCards session.remoteCards

                                    updated =
                                        { swapped
                                            | tradeSession = Nothing
                                            , tradeSelection = []
                                            , log =
                                                ("Trade complete: gave "
                                                    ++ cardNames session.localCards
                                                    ++ " and received "
                                                    ++ cardNames session.remoteCards
                                                    ++ "."
                                                )
                                                    :: model.log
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
                            , ( "deckA", Encode.list encodeBattleCardForResolver deckA )
                            , ( "deckB", Encode.list encodeBattleCardForResolver deckB )
                            ]
                        )
                    )

        _ ->
            ( model, Cmd.none )


recordBattleResult : Bool -> Bool -> PlayerStats -> PlayerStats
recordBattleResult isDraw localWon stats =
    { stats
        | battlesPlayed = stats.battlesPlayed + 1
        , battlesWon =
            stats.battlesWon
                + (if not isDraw && localWon then
                    1

                   else
                    0
                  )
        , battlesLost =
            stats.battlesLost
                + (if not isDraw && not localWon then
                    1

                   else
                    0
                  )
        , battlesDrawn =
            stats.battlesDrawn
                + (if isDraw then
                    1

                   else
                    0
                  )
    }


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
                            , stats = recordBattleResult True False model.stats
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
                        { model
                            | battleFinalized = True
                            , stats = recordBattleResult False localWon model.stats
                        }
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
                                        , battleSelection = List.filter ((/=) prize.id) model.battleSelection
                                        , battlePrize = Just prize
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


validBattleSelection : Model -> List String
validBattleSelection model =
    List.foldl
        (\cardId selection ->
            if List.member cardId selection || not (List.any (\card -> card.id == cardId) model.collection) then
                selection

            else
                selection ++ [ cardId ]
        )
        []
        model.battleSelection


battleDeck : Model -> List BattleCard
battleDeck model =
    List.filterMap
        (\cardId ->
            model.collection
                |> List.filter (\card -> card.id == cardId)
                |> List.head
                |> Maybe.map battleCardFrom
        )
        (validBattleSelection model)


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
        BattlePreparing ->
            True

        BattleCommitted ->
            model.battleLocalSeed /= Nothing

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


incomingBattle : Model -> Bool
incomingBattle model =
    model.battleLocalSeed == Nothing
        && (model.battlePhase == BattleCommitted
                || (model.battlePhase == BattleIdle && not (List.isEmpty model.battleOpponentDeck))
           )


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
        ([ ( "i", Encode.string card.id )
        , ( "n", Encode.string card.name )
        , ( "r", Encode.int (rarityCode card.rarity) )
        , ( "h", Encode.int card.stats.health )
        , ( "a", Encode.int card.stats.attack )
        , ( "d", Encode.int card.stats.defense )
        , ( "x", Encode.int card.stats.specialAttack )
        , ( "y", Encode.int card.stats.specialDefense )
        , ( "s", Encode.int card.stats.speed )
         ]
            ++ (card.artUrl
                    |> Maybe.map (\artUrl -> [ ( "u", Encode.string artUrl ) ])
                    |> Maybe.withDefault []
               )
        )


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


encodeBattleCardForResolver : BattleCard -> Encode.Value
encodeBattleCardForResolver card =
    Encode.object
        [ ( "id", Encode.string card.id )
        , ( "name", Encode.string card.name )
        , ( "rarity", Encode.string (rarityToString card.rarity) )
        , ( "stats", encodeStats card.stats )
        ]


encodeBattleCardPacket : BattleCard -> Encode.Value
encodeBattleCardPacket card =
    Encode.list identity
        [ Encode.string card.id
        , Encode.string card.name
        , Encode.int (rarityCode card.rarity)
        , Encode.list Encode.int
            [ card.stats.health
            , card.stats.attack
            , card.stats.defense
            , card.stats.specialAttack
            , card.stats.specialDefense
            , card.stats.speed
            ]
        ]


battleCardDecoder : Decode.Decoder BattleCard
battleCardDecoder =
    Decode.oneOf
        [ battleCardTupleDecoder
        , battleCardObjectDecoder
        ]


battleCardTupleDecoder : Decode.Decoder BattleCard
battleCardTupleDecoder =
    Decode.map4 BattleCard
        (Decode.index 0 Decode.string)
        (Decode.index 1 Decode.string)
        (Decode.index 2 battleRarityDecoder)
        (Decode.index 3 battleStatsListDecoder)


battleCardObjectDecoder : Decode.Decoder BattleCard
battleCardObjectDecoder =
    Decode.map4 BattleCard
        (Decode.field "i" Decode.string)
        (Decode.field "n" Decode.string)
        (Decode.field "r" battleRarityDecoder)
        (Decode.field "s" battleStatsListDecoder)


battleStatsListDecoder : Decode.Decoder Stats
battleStatsListDecoder =
    Decode.list Decode.int
        |> Decode.andThen
            (\stats ->
                case stats of
                    [ health, attack, defense, specialAttack, specialDefense, speed ] ->
                        Decode.succeed (Stats health attack defense specialAttack specialDefense speed)

                    _ ->
                        Decode.fail "Battle card must include exactly six stats."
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


tradeCardListPacketDecoder : Decode.Decoder ( Int, String, List Card )
tradeCardListPacketDecoder =
    Decode.map3 (\version transactionId cards -> ( version, transactionId, cards ))
        (Decode.field "v" Decode.int)
        (Decode.field "x" Decode.string)
        (Decode.field "c" (Decode.list tradeCardDecoder))


tradeCommitPacketDecoder : Decode.Decoder TradeCommit
tradeCommitPacketDecoder =
    Decode.map4 TradeCommit
        (Decode.field "v" Decode.int)
        (Decode.field "x" Decode.string)
        (Decode.field "a" (Decode.list Decode.string))
        (Decode.field "b" (Decode.list Decode.string))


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


tradePhaseToString : TradePhase -> String
tradePhaseToString phase =
    case phase of
        AwaitingOfferResponse ->
            "awaiting-offer-response"

        ChoosingReturnCards ->
            "choosing-return-cards"

        AwaitingTradeCommit ->
            "awaiting-trade-commit"

        ReviewingTrade ->
            "reviewing-trade"

        AwaitingTradeReceipt ->
            "awaiting-trade-receipt"

        AwaitingTradeCancellation ->
            "awaiting-trade-cancellation"


tradePhaseDecoder : Decode.Decoder TradePhase
tradePhaseDecoder =
    Decode.string
        |> Decode.andThen
            (\phase ->
                case phase of
                    "awaiting-offer-response" ->
                        Decode.succeed AwaitingOfferResponse

                    "choosing-return-cards" ->
                        Decode.succeed ChoosingReturnCards

                    "awaiting-trade-commit" ->
                        Decode.succeed AwaitingTradeCommit

                    "reviewing-trade" ->
                        Decode.succeed ReviewingTrade

                    "awaiting-trade-receipt" ->
                        Decode.succeed AwaitingTradeReceipt

                    "awaiting-trade-cancellation" ->
                        Decode.succeed AwaitingTradeCancellation

                    _ ->
                        Decode.fail "Unknown card exchange phase."
            )


encodeTradeSession : TradeSession -> Encode.Value
encodeTradeSession session =
    Encode.object
        [ ( "transactionId", Encode.string session.transactionId )
        , ( "peerId", Encode.string session.peerId )
        , ( "localCards", Encode.list encodeCard session.localCards )
        , ( "remoteCards", Encode.list encodeCard session.remoteCards )
        , ( "phase", Encode.string (tradePhaseToString session.phase) )
        ]


tradeSessionDecoder : Decode.Decoder TradeSession
tradeSessionDecoder =
    Decode.map5 TradeSession
        (Decode.field "transactionId" Decode.string)
        (Decode.field "peerId" Decode.string)
        (Decode.field "localCards" (Decode.list cardDecoder))
        (Decode.field "remoteCards" (Decode.list cardDecoder))
        (Decode.field "phase" tradePhaseDecoder)


encodeState : Model -> Encode.Value
encodeState model =
    Encode.object
        [ ( "collection", Encode.list encodeCard model.collection )
        , ( "stats", encodePlayerStats model.stats )
        , ( "starterPackClaimed", Encode.bool model.starterPackClaimed )
        , ( "playerName", Encode.string model.playerName )
        , ( "tokens", Encode.int model.tokens )
        , ( "lastDrawTime", Encode.int model.lastDrawTime )
        , ( "nextCardId", Encode.int model.nextCardId )
        , ( "battleSelection", Encode.list Encode.string model.battleSelection )
        , ( "prizeOutbox", Encode.list encodePendingTransfer model.prizeOutbox )
        , ( "receivedPrizeTransactions", Encode.list Encode.string model.receivedPrizeTransactions )
        , ( "tradeOutbox", Encode.list encodePendingTransfer model.tradeOutbox )
        , ( "receivedTradeTransactions", Encode.list Encode.string model.receivedTradeTransactions )
        , ( "tradeSession", model.tradeSession |> Maybe.map encodeTradeSession |> Maybe.withDefault Encode.null )
        ]


encodePlayerStats : PlayerStats -> Encode.Value
encodePlayerStats stats =
    Encode.object
        [ ( "packsDrawn", Encode.int stats.packsDrawn )
        , ( "cardsDrawn", Encode.int stats.cardsDrawn )
        , ( "battlesPlayed", Encode.int stats.battlesPlayed )
        , ( "battlesWon", Encode.int stats.battlesWon )
        , ( "battlesLost", Encode.int stats.battlesLost )
        , ( "battlesDrawn", Encode.int stats.battlesDrawn )
        , ( "tradesCompleted", Encode.int stats.tradesCompleted )
        , ( "cardsTraded", Encode.int stats.cardsTraded )
        ]


playerStatsDecoder : Decode.Decoder PlayerStats
playerStatsDecoder =
    Decode.map8 PlayerStats
        (statField "packsDrawn")
        (Decode.oneOf
            [ Decode.field "cardsDrawn" Decode.int
            , Decode.field "packsDrawn" Decode.int |> Decode.map (\packs -> packs * cardsPerDraw)
            ]
            |> Decode.map (max 0)
        )
        (statField "battlesPlayed")
        (statField "battlesWon")
        (statField "battlesLost")
        (statField "battlesDrawn")
        (statField "tradesCompleted")
        (statField "cardsTraded")


statField : String -> Decode.Decoder Int
statField fieldName =
    Decode.oneOf
        [ Decode.field fieldName Decode.int
        , Decode.succeed 0
        ]
        |> Decode.map (max 0)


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

        stats =
            Decode.decodeValue (Decode.field "stats" playerStatsDecoder) value
                |> Result.withDefault emptyPlayerStats

        starterPackClaimed =
            Decode.decodeValue (Decode.field "starterPackClaimed" Decode.bool) value
                |> Result.withDefault False

        tokens =
            Decode.decodeValue (Decode.field "tokens" Decode.int) value
                |> Result.withDefault 0

        lastDrawTime =
            Decode.decodeValue (Decode.field "lastDrawTime" Decode.int) value
                |> Result.withDefault 0

        nextCardId =
            Decode.decodeValue (Decode.field "nextCardId" Decode.int) value
                |> Result.withDefault (List.length collection)

        playerName =
            Decode.decodeValue (Decode.field "playerName" Decode.string) value
                |> Result.withDefault defaultPlayerName
                |> String.trim
                |> (\name ->
                        if String.isEmpty name || utf8ByteLength name > maxAdvertisingNameBytes then
                            defaultPlayerName

                        else
                            name
                   )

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

        tradeSession =
            Decode.decodeValue (Decode.field "tradeSession" (Decode.nullable tradeSessionDecoder)) value
                |> Result.withDefault Nothing
    in
    { cardCatalog = catalog
    , catalogError = catalogError
    , collection = collection
    , tokens = max 0 tokens
    , stats = stats
    , starterPackClaimed = starterPackClaimed
    , lastDrawTime = max 0 lastDrawTime
    , currentTime = 0
    , nextCardId = max 0 nextCardId
    , savedStateLoaded = False
    , drawPending = False
    , lastDrawn = []
    , recentDrawExpanded = False
    , discoveredDevices = []
    , connectedDevice = Nothing
    , connectionStatus = "Not connected"
    , advertisingStatus = "Starting..."
    , playerName = playerName
    , scanning = False
    , tradeSelection = []
    , pendingTradeId = Nothing
    , log = []
    , activeTab = CardsTab
    , battleGuideOpen = False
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
    , battlePrize = Nothing
    , battleLocalDeck = []
    , battleLocalResultHash = Nothing
    , battleRemoteResultHash = Nothing
    , battleFinalized = False
    , battleLocalIsA = False
    , battlePeerId = Nothing
    , prizeOutbox = prizeOutbox
    , receivedPrizeTransactions = receivedPrizeTransactions
    , tradeOutbox = tradeOutbox
    , receivedTradeTransactions = receivedTradeTransactions
    , tradeSession = tradeSession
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


port disconnectDevice : String -> Cmd msg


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


sendTradePacket : String -> String -> Encode.Value -> Cmd Msg
sendTradePacket peerId transactionId packet =
    sendTradeData
        (Encode.object
            [ ( "peerId", Encode.string peerId )
            , ( "id", Encode.string transactionId )
            , ( "packet", packet )
            ]
        )


port prepareBattle : Encode.Value -> Cmd msg


port verifyBattleReveal : Encode.Value -> Cmd msg


port resolveBattle : Encode.Value -> Cmd msg


port startAdvertising : String -> Cmd msg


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

        topbarStatus =
            model.connectedDevice
                |> Maybe.map (\device -> "Connected to " ++ device.name)
                |> Maybe.withDefault model.advertisingStatus

        page =
            case model.activeTab of
                CardsTab ->
                    viewCardsPage model remaining drawReady timerProgress

                TradingTab ->
                    viewTradingPage model connectedName

                BattleTab ->
                    viewBattlePage model

                StatsTab ->
                    viewStatsPage model
    in
    div [ class "app-shell" ]
        [ header [ class "topbar" ]
            [ div [ class "brand" ]
                [ div [ class "brand-sigil", title "Card Vault" ] [ text "✦" ]
                , div []
                    [ h1 [] [ text "Card Vault" ]
                    ]
                ]
            , div [ class "topbar-status" ]
                [ span
                    [ class
                        (if model.connectedDevice == Nothing then
                            "status-dot"

                         else
                            "status-dot connected"
                        )
                    , attribute "aria-hidden" "true"
                    ]
                    []
                , span [ class "topbar-status-label" ] [ text topbarStatus ]
                ]
            ]
        , main_ [ class "main-content" ]
            [ viewTabs model.activeTab
            , page
            , viewActivity model.log
            , viewSelectedCard model
            ]
        ]


viewTabs : Tab -> Html Msg
viewTabs activeTab =
    nav [ class "tab-nav", attribute "aria-label" "Main navigation" ]
        [ tabButton activeTab CardsTab "Cards" "♢"
        , tabButton activeTab TradingTab "Trading" "⇄"
        , tabButton activeTab BattleTab "Battle" "⚔"
        , tabButton activeTab StatsTab "Stats" "▤"
        ]


tabButton : Tab -> Tab -> String -> String -> Html Msg
tabButton activeTab tab label icon =
    button
        [ class (if activeTab == tab then "tab-button active" else "tab-button")
        , onClick (ChangeTab tab)
        , attribute "aria-current"
            (if activeTab == tab then
                "page"

             else
                "false"
            )
        ]
        [ span [ class "tab-icon", attribute "aria-hidden" "true" ] [ text icon ]
        , span [ class "tab-label" ] [ text label ]
        ]


viewCardsPage : Model -> Int -> Bool -> Int -> Html Msg
viewCardsPage model remaining drawReady timerProgress =
    section []
        [ section [ class "panel draw-panel draw-card-panel" ]
            [ div [ class "panel-heading" ]
                [ div []
                    [ h2 [] [ text "Draw a pack" ]
                    ]
                , span [ class "pack-count" ]
                    [ text
                        (if not model.starterPackClaimed then
                            "10-card first pack"

                         else
                            "5 per pack"
                        )
                    ]
                ]
            , div [ class "timer-row" ]
                [ span [ class "timer-label" ]
                    [ text
                        (if not model.starterPackClaimed then
                            "STARTER PACK"

                         else if remaining == 0 then
                            "NEXT PACK"

                         else
                            "NEXT PACK IN"
                        )
                    ]
                , span
                    [ class
                        (if not model.starterPackClaimed || remaining == 0 then
                            "timer-value timer-ready"

                         else
                            "timer-value"
                        )
                    ]
                    [ text
                        (if not model.starterPackClaimed || remaining == 0 then
                            "READY"

                         else
                            formatDuration remaining
                        )
                    ]
                ]
            , div [ class "timer-track" ]
                [ div
                    [ class "timer-fill"
                    , Html.Attributes.style "width"
                        (if not model.starterPackClaimed then
                            "100%"

                         else
                            String.fromInt timerProgress ++ "%"
                        )
                    ]
                    []
                ]
            , div [ class "draw-footer" ]
                [ button
                    [ class "button button-gold draw-button"
                    , onClick RequestDraw
                    , disabled (not drawReady)
                    ]
                    [ text
                        (if model.drawPending then
                            "Drawing..."

                         else if not model.starterPackClaimed then
                            "Draw 10 Cards"

                         else if remaining == 0 then
                            "Draw " ++ String.fromInt (cardsPerDrawFor model) ++ " Cards"

                         else if drawReady then
                            "Draw early · 10 tokens"

                         else
                            "Draw " ++ String.fromInt (cardsPerDrawFor model) ++ " cards"
                        )
                    ]
                , div [ class "token-note" ]
                    [ span [ class "token-icon" ] [ text "✧" ]
                    , span [] [ text (String.fromInt model.tokens ++ " / 10 tokens") ]
                    ]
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
                        [ h2 [] [ text "Your new cards" ]
                        ]
                    , button
                        [ class "button button-outline recent-toggle"
                        , onClick ToggleRecentDraw
                        , attribute "aria-expanded"
                            (if model.recentDrawExpanded then
                                "true"

                             else
                                "false"
                            )
                        ]
                        [ text
                            (if model.recentDrawExpanded then
                                "Hide"

                             else
                                "Show · " ++ String.fromInt (List.length model.lastDrawn)
                            )
                        ]
                    ]
                , if model.recentDrawExpanded then
                    div [ class "card-grid recent-grid" ] (List.map (viewCard model) model.lastDrawn)

                  else
                    text ""
                ]
        , section [ class "collection-section" ]
            [ div [ class "section-heading" ]
                [ div []
                    [ h2 [] [ text "Cards" ]
                    ]
                , span [ class "collection-count" ]
                    [ text (String.fromInt (List.length model.collection) ++ " cards") ]
                ]
            , if List.isEmpty model.collection then
                div [ class "empty-state" ]
                    [ div [ class "empty-mark" ] [ text "✧" ]
                    , h3 [] [ text "No cards yet" ]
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
                            [ h3 [] [ text "No matching cards" ] ]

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
                [ h2 [] [ text "Trade" ]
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
                , div [ class "connection-card-copy" ]
                    [ h3 [] [ text connectedName ] ]
                , case model.connectedDevice of
                    Just _ ->
                        button
                            [ class "button button-small button-outline"
                            , onClick DisconnectFromPlayer
                            , disabled (model.connectionStatus == "Disconnecting...")
                            ]
                            [ text "Disconnect" ]

                    Nothing ->
                        text ""
                ]
            , div [ class "advertising-name-panel" ]
                [ label [ class "advertising-name-label", attribute "for" "advertising-name" ]
                    [ text "Player name" ]
                , div [ class "advertising-name-control" ]
                    [ Html.input
                        [ class "advertising-name-input"
                        , attribute "id" "advertising-name"
                        , attribute "type" "text"
                        , attribute "maxlength" "12"
                        , attribute "aria-label" "Player name"
                        , value model.playerName
                        , onInput SetAdvertisingName
                        ]
                        []
                    , button
                        [ class "button button-small button-gold"
                        , onClick ApplyAdvertisingName
                        , disabled
                            (String.isEmpty (String.trim model.playerName)
                                || utf8ByteLength model.playerName > maxAdvertisingNameBytes
                            )
                        ]
                        [ text "Save" ]
                    ]
                , span [ class "advertising-name-count" ]
                    [ text (String.fromInt (utf8ByteLength model.playerName) ++ " / " ++ String.fromInt maxAdvertisingNameBytes ++ " bytes") ]
                ]
            , div [ class "trade-actions" ]
                [ button [ class "button button-outline", onClick ScanDevices, disabled model.scanning ]
                    [ text (if model.scanning then "Searching..." else "Find players") ]
                , button
                    [ class "button button-quiet"
                    , onClick StartAdvertising
                    , disabled (model.advertisingStatus == "Starting...")
                    ]
                    [ text "Restart" ]
                ]
            , if List.isEmpty model.discoveredDevices then
                text ""

              else
                ul [ class "device-list" ] (List.map viewDevice model.discoveredDevices)
            ]
        , viewTradeSession model
        , section [ class "collection-section" ]
            [ div [ class "section-heading" ]
                [ div []
                    [ h2 []
                        [ text
                            (if model.tradeSession |> Maybe.map (\session -> session.phase == ChoosingReturnCards) |> Maybe.withDefault False then
                                "Choose return cards"

                             else
                                "Your cards"
                            )
                        ]
                    ]
                , span [ class "collection-count" ]
                    [ text
                        (String.fromInt (List.length model.tradeSelection)
                            ++ " selected · "
                            ++ String.fromInt (List.length model.collection)
                            ++ " cards"
                        )
                    ]
                ]
            , if List.isEmpty model.collection then
                div [ class "empty-state" ]
                    [ h3 [] [ text "No cards to trade" ]
                    , button [ class "button button-outline", onClick (ChangeTab CardsTab) ] [ text "Draw pack" ]
                    ]

              else
                div [ class "card-grid trade-card-grid" ] (List.map (viewTradeCardOption model) model.collection)
            ]
        ]


viewTradeSession : Model -> Html Msg
viewTradeSession model =
    section [ class "panel trade-session-panel" ]
        [ div [ class "panel-heading" ]
        [ div [] [ h3 [] [ text "Exchange" ] ]
            , span [ class "pack-count" ]
                [ text
                    (case model.tradeSession of
                        Nothing ->
                            "NO ACTIVE TRADE"

                        Just session ->
                            case session.phase of
                                AwaitingOfferResponse ->
                                    "OFFER SENT"

                                ChoosingReturnCards ->
                                    "YOUR TURN"

                                AwaitingTradeCommit ->
                                    "AWAITING CONFIRM"

                                ReviewingTrade ->
                                    "REVIEW"

                                AwaitingTradeReceipt ->
                                    "COMPLETING"

                                AwaitingTradeCancellation ->
                                    "CANCELLING"
                    )
                ]
            ]
        , case model.tradeSession of
            Nothing ->
                div [ class "trade-session-empty" ]
                    [ button
                        [ class "button button-gold"
                        , onClick StartTrade
                        , disabled (List.isEmpty model.tradeSelection || model.connectedDevice == Nothing)
                        ]
                        [ text                         (if List.isEmpty model.tradeSelection then
                            "Select cards"

                         else
                            "Offer " ++ String.fromInt (List.length model.tradeSelection)
                        ) ]
                    ]

            Just session ->
                let
                    ( yourCards, theirCards ) =
                        case session.phase of
                            ChoosingReturnCards ->
                                ( selectedTradeCards model, session.remoteCards )

                            _ ->
                                ( session.localCards, session.remoteCards )
                in
                div []
                    [ div [ class "trade-exchange-summary" ]
                        [ viewTradeSide "Your cards" yourCards
                        , span [ class "trade-exchange-mark", attribute "aria-hidden" "true" ] [ text "⇄" ]
                        , viewTradeSide "Their cards" theirCards
                        ]
                    , p [ class "muted trade-session-status" ]
                        [ text
                            (case session.phase of
                                AwaitingOfferResponse ->
                                    "Waiting for their return"

                                ChoosingReturnCards ->
                                    "Choose return cards"

                                AwaitingTradeCommit ->
                                    "Waiting for confirmation"

                                ReviewingTrade ->
                                    "Review and confirm"

                                AwaitingTradeReceipt ->
                                    "Completing..."

                                AwaitingTradeCancellation ->
                                    "Cancelling..."
                            )
                        ]
                    , div [ class "trade-session-actions" ]
                        [ case session.phase of
                            ChoosingReturnCards ->
                                button
                                    [ class "button button-gold"
                                    , onClick SendTradeCounter
                                    , disabled (List.isEmpty model.tradeSelection || model.connectedDevice == Nothing)
                                    ]
                                    [ text ("Offer " ++ String.fromInt (List.length model.tradeSelection)) ]

                            ReviewingTrade ->
                                button [ class "button button-gold", onClick ConfirmTrade ] [ text "Confirm trade" ]

                            AwaitingTradeReceipt ->
                                text ""

                            AwaitingTradeCancellation ->
                                text ""

                            _ ->
                                text ""
                        , if session.phase == AwaitingTradeReceipt || session.phase == AwaitingTradeCancellation then
                            text ""

                          else
                            button [ class "button button-quiet", onClick CancelTrade ] [ text "Cancel" ]
                        ]
                    ]
        ]


viewTradeSide : String -> List Card -> Html Msg
viewTradeSide heading cards =
    section [ class "trade-side" ]
        [ h4 [] [ text heading ]
        , if List.isEmpty cards then
            p [ class "muted small" ] [ text "None" ]

          else
            ul []
                (List.map
                    (\card ->
                        li []
                            [ span [] [ text card.name ]
                            , span [ class "trade-card-rarity" ] [ text (rarityToString card.rarity) ]
                            , span [ class "trade-card-stats" ]
                                [ text
                                    (String.fromInt card.stats.health
                                        ++ " HP · "
                                        ++ String.fromInt card.stats.attack
                                        ++ " ATK · "
                                        ++ String.fromInt card.stats.defense
                                        ++ " DEF"
                                    )
                                ]
                            ]
                    )
                    cards
                )
        ]


viewTradeCardOption : Model -> Card -> Html Msg
viewTradeCardOption model card =
    let
        isSelected =
            List.member card.id model.tradeSelection

        canSelect =
            model.tradeSession
                |> Maybe.map (\session -> session.phase == ChoosingReturnCards)
                |> Maybe.withDefault True
    in
    div [ class "trade-card-option" ]
        [ viewCard model card
        , button
            [ class
                (if isSelected then
                    "button button-small button-gold trade-card-toggle"

                 else
                    "button button-small button-outline trade-card-toggle"
                )
            , onClick (ToggleTradeCard card.id)
            , disabled (not canSelect || not (tradeCardsAvailable model [ card ]))
            ]
            [ text
                (if isSelected then
                    "Remove from offer"

                 else
                    "Add to offer"
                )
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
            battleLocked model
    in
    section [ class "page-content battle-page" ]
        [ div [ class "section-heading battle-heading" ]
            [ div []
                [ h2 [] [ text "Battle" ]
                ]
            , div [ class "battle-heading-actions" ]
                [ button
                    [ class "button button-outline battle-guide-toggle"
                    , onClick ToggleBattleGuide
                    , attribute "aria-expanded"
                        (if model.battleGuideOpen then
                            "true"

                         else
                            "false"
                        )
                    ]
                    [ text "Guide" ]
                , span [ class "trade-mark", attribute "aria-hidden" "true" ] [ text "⚔" ]
                ]
            ]
        , if model.battleGuideOpen then
            viewBattleGuide

          else
            text ""
        , div [ class "battle-columns" ]
            [ section [ class "panel deck-builder" ]
                [ div [ class "panel-heading" ]
                    [ div []
                        [ h3 [] [ text "Your deck" ]
                        ]
                    , span [ class (if List.length chosen == 6 && deckCost <= 20 then "deck-count valid" else "deck-count") ]
                        [ text (String.fromInt (List.length chosen) ++ " / 6 · " ++ String.fromInt deckCost ++ " / 20 cost") ]
                    ]
                , if List.isEmpty model.collection then
                    div [ class "empty-state deck-empty" ]
                        [ h3 [] [ text "No cards yet" ]
                        , button [ class "button button-outline", onClick (ChangeTab CardsTab) ] [ text "Draw pack" ]
                        ]

                  else
                    div [ class "battle-card-picker" ]
                        (List.map (viewBattleCardChoice model) model.collection)
                , if List.isEmpty deckErrors then
                    text ""

                  else
                    ul [ class "deck-errors" ] (List.map (\error -> li [] [ text error ]) deckErrors)
                , div [ class "battle-start-row" ]
                    [ button
                        [ class "button button-gold"
                        , onClick StartBattle
                        , disabled (inProgress || not (List.isEmpty deckErrors) || model.connectedDevice == Nothing)
                        ]
                        [ text
                            (battleActionLabel model)
                        ]
                    , if model.connectedDevice == Nothing then
                        button [ class "button button-outline", onClick (ChangeTab TradingTab) ] [ text "Connect" ]

                      else
                        text ""
                    ]
                ]
            , section [ class "panel battle-status-panel" ]
                [ h3 [] [ text (battlePhaseLabel model) ]
                , if List.member model.battlePhase [ BattleRevealing, BattleResolving, BattleWaitingForResult ] then
                    div [ class "battle-resolving", attribute "role" "status", attribute "aria-live" "polite" ]
                        [ span [ class "battle-resolving-sigil", attribute "aria-hidden" "true" ] [ text "⚔" ]
                        , strong [ class "battle-resolving-copy" ] [ text (battleAnimationLabel model.battlePhase) ]
                        , div [ class "battle-resolving-slots", attribute "aria-hidden" "true" ]
                            (List.map (\slot -> span [ class "battle-resolving-slot" ] [ text slot ]) [ "1", "2", "3", "4", "5", "6" ])
                        ]

                  else
                    text ""
                , if model.battleError == "" then
                    text ""

                  else
                    p [ class "battle-error" ] [ text model.battleError ]
                , if List.isEmpty model.battleOpponentDeck then
                    text ""

                  else
                    div [ class "opponent-deck" ]
                        [ h4 [] [ text "Opponent deck" ]
                        , ul [] (List.map (\card -> li [] [ text (card.name ++ " · " ++ rarityToString card.rarity) ]) model.battleOpponentDeck)
                        ]
                , if List.isEmpty model.prizeOutbox then
                    text ""

                  else
                    div [ class "outbox-notice" ]
                        [ p [] [ text (String.fromInt (List.length model.prizeOutbox) ++ " prize pending · reconnect to retry") ]
                        ]
                ]
            ]
        , viewBattleResult model
        ]


viewBattleGuide : Html Msg
viewBattleGuide =
    section [ class "panel battle-guide" ]
        [ div [ class "panel-heading" ]
            [ div []
                [ h3 [] [ text "Battle guide" ]
                ]
            , button [ class "modal-close guide-close", onClick ToggleBattleGuide, title "Close battle guide" ] [ text "×" ]
            ]
        , div [ class "battle-guide-columns" ]
            [ div [ class "battle-guide-stats" ]
                [ viewGuideStat "Health" "Survival · affects points"
                , viewGuideStat "Attack" "Physical damage"
                , viewGuideStat "Defense" "Blocks physical"
                , viewGuideStat "Special Attack" "Arcane damage"
                , viewGuideStat "Special Defense" "Blocks arcane"
                , viewGuideStat "Speed" "Strikes first · breaks ties"
                ]
            , div [ class "battle-guide-flow" ]
                [ h4 [] [ text "6 matchups · points decide · speed breaks ties" ]
                ]
            ]
        ]


viewGuideStat : String -> String -> Html Msg
viewGuideStat name description =
    article [ class "battle-guide-stat" ]
        [ h4 [] [ text name ]
        , p [] [ text description ]
        ]


cardDefinitionKey : { a | name : String, rarity : Rarity, stats : Stats, artUrl : Maybe String } -> String
cardDefinitionKey card =
    Encode.encode 0
        (Encode.object
            [ ( "name", Encode.string card.name )
            , ( "rarity", Encode.string (rarityToString card.rarity) )
            , ( "stats", encodeStats card.stats )
            , ( "artUrl", card.artUrl |> Maybe.map Encode.string |> Maybe.withDefault Encode.null )
            ]
        )


viewStatsPage : Model -> Html Msg
viewStatsPage model =
    let
        uniqueCatalog =
            List.foldl
                (\template known ->
                    if List.any (\entry -> cardDefinitionKey entry == cardDefinitionKey template) known then
                        known

                    else
                        template :: known
                )
                []
                model.cardCatalog

        collectedDefinitions =
            List.foldl
                (\card known ->
                    let
                        key =
                            cardDefinitionKey card
                    in
                    if List.any (\template -> cardDefinitionKey template == key) uniqueCatalog
                        && not (List.any (\entry -> cardDefinitionKey entry == key) known) then
                        card :: known

                    else
                        known
                )
                []
                model.collection

        librarySize =
            List.length uniqueCatalog

        collectedCount =
            List.length collectedDefinitions

        collectionPercent =
            if librarySize == 0 then
                0

            else
                round (toFloat collectedCount * 100 / toFloat librarySize)

        progressWidth =
            String.fromInt collectionPercent ++ "%"
    in
    section [ class "page-content stats-page" ]
        [ div [ class "section-heading" ]
            [ div []
                [ h2 [] [ text "Stats" ]
                ]
            , span [ class "stats-heading-icon", attribute "aria-hidden" "true" ] [ text "✧" ]
            ]
        , div [ class "stats-grid" ]
            [ viewStatCard "Packs opened" (String.fromInt model.stats.packsDrawn) "▤"
            , viewStatCard "Cards drawn" (String.fromInt model.stats.cardsDrawn) "✦"
            , viewStatCard "Trades completed" (String.fromInt model.stats.tradesCompleted) "⇄"
            , viewStatCard "Cards exchanged" (String.fromInt model.stats.cardsTraded) "♧"
            , viewStatCard "Battles fought" (String.fromInt model.stats.battlesPlayed) "⚔"
            , viewStatCard "W / L / D"
                (String.fromInt model.stats.battlesWon
                    ++ " / "
                    ++ String.fromInt model.stats.battlesLost
                    ++ " / "
                    ++ String.fromInt model.stats.battlesDrawn
                )
                "⚑"
            ]
        , section [ class "panel collection-progress" ]
            [ div [ class "collection-progress-heading" ]
                [ div []
                    [ h3 [] [ text "Collection" ]
                    ]
                , strong [ class "collection-percent" ] [ text progressWidth ]
                ]
            , div
                [ class "collection-progress-track"
                , attribute "role" "progressbar"
                , attribute "aria-label" "Unique cards collected"
                , attribute "aria-valuemin" "0"
                , attribute "aria-valuemax" (String.fromInt (max 1 librarySize))
                , attribute "aria-valuenow" (String.fromInt collectedCount)
                ]
                [ div [ class "collection-progress-fill", Html.Attributes.style "width" progressWidth ] [] ]
            , p [ class "muted collection-progress-copy" ]
                [ text
                    (String.fromInt collectedCount
                    ++ " / "
                        ++ String.fromInt librarySize
                    ++ " unique cards"
                    )
                ]
            ]
        , p [ class "stats-history-note" ]
            [ text "Tracking starts with this version." ]
        ]


viewStatCard : String -> String -> String -> Html Msg
viewStatCard label value icon =
    article [ class "stat-card" ]
        [ span [ class "stat-icon", attribute "aria-hidden" "true" ] [ text icon ]
        , p [ class "eyebrow" ] [ text label ]
        , strong [ class "stat-value" ] [ text value ]
        ]


viewBattleCardChoice : Model -> Card -> Html Msg
viewBattleCardChoice model card =
    let
        selection =
            validBattleSelection model

        selectedIndex =
            selection
                |> List.indexedMap Tuple.pair
                |> List.filter (\( _, id ) -> id == card.id)
                |> List.head

        isSelected =
            selectedIndex /= Nothing

        unavailable =
            not isSelected && List.length selection >= 6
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
                    , button [ class "order-button", onClick (MoveBattleCard card.id 1), disabled (battleLocked model || index == List.length selection - 1), title "Move this card later" ] [ text "↓" ]
                    ]
        ]


battlePhaseLabel : Model -> String
battlePhaseLabel model =
    case model.battlePhase of
        BattleIdle ->
            if incomingBattle model then
                "Incoming battle"

            else
                "Ready"

        BattlePreparing ->
            "Preparing..."

        BattleCommitted ->
            if incomingBattle model then
                "Incoming battle"

            else
                "Waiting for player"

        BattleRevealing ->
            "Verifying"

        BattleResolving ->
            "Resolving"

        BattleWaitingForResult ->
            "Verifying result"

        BattleWaitingForPrize ->
            "Prize incoming"

        BattleWon ->
            "Victory"

        BattleLost ->
            "Defeat"

        BattleDrawn ->
            "Draw"

        BattleAborted ->
            "Stopped safely"


battleAnimationLabel : BattlePhase -> String
battleAnimationLabel phase =
    case phase of
        BattleRevealing ->
            "Verifying the duel..."

        BattleResolving ->
            "Resolving duels..."

        BattleWaitingForResult ->
            "Confirming result..."

        _ ->
            "Battle in progress..."


battleActionLabel : Model -> String
battleActionLabel model =
    case model.battlePhase of
        BattleIdle ->
            if incomingBattle model then
                "Accept battle"

            else
                "Challenge"

        BattlePreparing ->
            "Preparing..."

        BattleCommitted ->
            if incomingBattle model then
                "Accept battle"

            else
                "Waiting for player"

        BattleRevealing ->
            "Verifying..."

        BattleResolving ->
            "Resolving..."

        BattleWaitingForResult ->
            "Checking result..."

        BattleWaitingForPrize ->
            "Prize pending"

        BattleWon ->
            "Battle again"

        BattleLost ->
            "Battle again"

        BattleDrawn ->
            "Battle again"

        BattleAborted ->
            "Try again"


viewBattleResult : Model -> Html Msg
viewBattleResult model =
    if not model.battleFinalized then
        text ""

    else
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

                    orderedOpponentDeck =
                        List.filterMap
                            (\cardId ->
                                model.battleOpponentDeck
                                    |> List.filter (\card -> card.id == cardId)
                                    |> List.head
                            )
                            model.battleRemoteOrder

                    prizeMessage =
                        case model.battlePrize of
                            Just prize ->
                                if localWinner then
                                    "You won " ++ prize.name ++ " from your opponent."

                                else
                                    "You lost " ++ prize.name ++ " to your opponent."

                            Nothing ->
                                if result.winner == "draw" then
                                    "No card changed hands."

                                else if localWinner then
                                    "Your prize card is on its way."

                                else
                                    "The prize transfer is pending."
                in
                section [ class "battle-result panel" ]
                    [ div [ class "section-heading" ]
                        [ div []
                            [ p [ class "eyebrow" ] [ text "BATTLE RECAP" ]
                            , h3 [] [ text (if result.winner == "draw" then "Draw" else if localWinner then "Victory" else "Defeat") ]
                            ]
                        , span [ class "battle-score" ] [ text (formatBattleScore localScore ++ " — " ++ formatBattleScore opponentScore) ]
                        ]
                    , p [ class "muted small" ]
                        [ text ("Speed "
                            ++ String.fromInt (if model.battleLocalIsA then result.speedA else result.speedB)
                            ++ " — "
                            ++ String.fromInt (if model.battleLocalIsA then result.speedB else result.speedA)
                        )
                        ]
                    , p [ class "muted small battle-prize-message" ] [ text prizeMessage ]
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

                                    opponentHp =
                                        if model.battleLocalIsA then
                                            duel.hpB

                                        else
                                            duel.hpA

                                    localDuelScore =
                                        if model.battleLocalIsA then
                                            duel.scoreA

                                        else
                                            duel.scoreB

                                    opponentDuelScore =
                                        if model.battleLocalIsA then
                                            duel.scoreB

                                        else
                                            duel.scoreA

                                    localCard =
                                        List.drop index model.battleLocalDeck |> List.head

                                    opponentCard =
                                        List.drop index orderedOpponentDeck |> List.head

                                    localName =
                                        localCard |> Maybe.map .name |> Maybe.withDefault ("Your card · slot " ++ String.fromInt (index + 1))

                                    opponentName =
                                        opponentCard |> Maybe.map .name |> Maybe.withDefault ("Opponent · slot " ++ String.fromInt (index + 1))

                                    localMaxHealth =
                                        localCard |> Maybe.map (.stats >> .health) |> Maybe.withDefault localHp

                                    opponentMaxHealth =
                                        opponentCard |> Maybe.map (.stats >> .health) |> Maybe.withDefault opponentHp
                                in
                                article [ class ("duel-result duel-" ++ String.toLower duelLabel) ]
                                    [ div [ class "duel-result-heading" ]
                                        [ span [ class "duel-slot" ] [ text (String.fromInt (index + 1)) ]
                                        , div [ class "duel-matchup" ]
                                            [ strong [] [ text localName ]
                                            , span [ class "duel-versus" ] [ text "vs" ]
                                            , strong [] [ text opponentName ]
                                            ]
                                        , span [ class "duel-outcome" ] [ text duelLabel ]
                                        ]
                                    , div [ class "duel-result-meta" ]
                                        [ text
                                            (String.fromInt duel.rounds
                                                ++ (if duel.rounds == 1 then
                                                        " round"

                                                    else
                                                        " rounds"
                                                   )
                                                ++ " · Points "
                                                ++ formatBattleScore localDuelScore
                                                ++ " — "
                                                ++ formatBattleScore opponentDuelScore
                                            )
                                        ]
                                    , div [ class "duel-health-bars" ]
                                        [ viewBattleHealth "Your HP" localHp localMaxHealth
                                        , viewBattleHealth "Opponent HP" opponentHp opponentMaxHealth
                                        ]
                                    ]
                            )
                            result.duels
                        )
                    ]


viewBattleHealth : String -> Int -> Int -> Html Msg
viewBattleHealth label remainingHealth maximumHealth =
    let
        safeMaximum =
            max 1 maximumHealth

        safeRemaining =
            max 0 remainingHealth

        percentage =
            min 100 (safeRemaining * 100 // safeMaximum)
    in
    div [ class "duel-health-line" ]
        [ span [ class "duel-health-label" ] [ text label ]
        , div [ class "duel-health-track" ]
            [ div [ class "duel-health-fill", Html.Attributes.style "width" (String.fromInt percentage ++ "%") ] [] ]
        , span [ class "duel-health-value" ] [ text (String.fromInt safeRemaining ++ " / " ++ String.fromInt safeMaximum) ]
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
            [ h3 [] [ text "Activity" ]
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
                || (model.tradeSession
                        |> Maybe.map (\session -> List.any (\offered -> offered.id == card.id) session.localCards)
                        |> Maybe.withDefault False
                   )

        selectedForOffer =
            List.member card.id model.tradeSelection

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
                    [ div [ class "stats-row modal-stats" ]
                        [ viewStat "HEALTH" card.stats.health
                        , viewStat "ATTACK" card.stats.attack
                        , viewStat "DEFENSE" card.stats.defense
                        , viewStat "SP. ATK" card.stats.specialAttack
                        , viewStat "SP. DEF" card.stats.specialDefense
                        , viewStat "SPEED" card.stats.speed
                        ]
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
                            , disabled
                                (isPending
                                    || (model.tradeSession
                                            |> Maybe.map (\session -> session.phase /= ChoosingReturnCards)
                                            |> Maybe.withDefault False
                                       )
                                    || (model.pendingTradeId /= Nothing)
                                    || battleCardLocked
                                    || queuedForAnotherPlayer
                                    || matchingTrade /= Nothing
                                )
                            ]
                            [ text
                                (if isPending then
                                    "Locked in exchange"

                                 else if queuedForAnotherPlayer then
                                    "Queued for other player"

                                 else if matchingTrade /= Nothing then
                                    "Trade already pending"

                                 else if selectedForOffer then
                                    "Remove from offer"

                                 else
                                    "Add to offer"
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
            [ h3 [] [ text device.name ] ]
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
