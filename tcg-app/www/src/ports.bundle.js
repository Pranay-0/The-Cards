(() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __esm = (fn, res, err) => function __init() {
    if (err) throw err[0];
    try {
      return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
    } catch (e) {
      throw err = [e], e;
    }
  };
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };

  // node_modules/@capacitor/core/dist/index.js
  var createCapacitorPlatforms, initPlatforms, CapacitorPlatforms, addPlatform, setPlatform, ExceptionCode, CapacitorException, getPlatformId, createCapacitor, initCapacitorGlobal, Capacitor, registerPlugin, Plugins, WebPlugin, encode, decode, CapacitorCookiesPluginWeb, CapacitorCookies, readBlobAsBase64, normalizeHttpHeaders, buildUrlParams, buildRequestInit, CapacitorHttpPluginWeb, CapacitorHttp;
  var init_dist = __esm({
    "node_modules/@capacitor/core/dist/index.js"() {
      createCapacitorPlatforms = (win) => {
        const defaultPlatformMap = /* @__PURE__ */ new Map();
        defaultPlatformMap.set("web", { name: "web" });
        const capPlatforms = win.CapacitorPlatforms || {
          currentPlatform: { name: "web" },
          platforms: defaultPlatformMap
        };
        const addPlatform2 = (name, platform) => {
          capPlatforms.platforms.set(name, platform);
        };
        const setPlatform2 = (name) => {
          if (capPlatforms.platforms.has(name)) {
            capPlatforms.currentPlatform = capPlatforms.platforms.get(name);
          }
        };
        capPlatforms.addPlatform = addPlatform2;
        capPlatforms.setPlatform = setPlatform2;
        return capPlatforms;
      };
      initPlatforms = (win) => win.CapacitorPlatforms = createCapacitorPlatforms(win);
      CapacitorPlatforms = /* @__PURE__ */ initPlatforms(typeof globalThis !== "undefined" ? globalThis : typeof self !== "undefined" ? self : typeof window !== "undefined" ? window : typeof global !== "undefined" ? global : {});
      addPlatform = CapacitorPlatforms.addPlatform;
      setPlatform = CapacitorPlatforms.setPlatform;
      (function(ExceptionCode2) {
        ExceptionCode2["Unimplemented"] = "UNIMPLEMENTED";
        ExceptionCode2["Unavailable"] = "UNAVAILABLE";
      })(ExceptionCode || (ExceptionCode = {}));
      CapacitorException = class extends Error {
        constructor(message, code, data) {
          super(message);
          this.message = message;
          this.code = code;
          this.data = data;
        }
      };
      getPlatformId = (win) => {
        var _a, _b;
        if (win === null || win === void 0 ? void 0 : win.androidBridge) {
          return "android";
        } else if ((_b = (_a = win === null || win === void 0 ? void 0 : win.webkit) === null || _a === void 0 ? void 0 : _a.messageHandlers) === null || _b === void 0 ? void 0 : _b.bridge) {
          return "ios";
        } else {
          return "web";
        }
      };
      createCapacitor = (win) => {
        var _a, _b, _c, _d, _e;
        const capCustomPlatform = win.CapacitorCustomPlatform || null;
        const cap = win.Capacitor || {};
        const Plugins2 = cap.Plugins = cap.Plugins || {};
        const capPlatforms = win.CapacitorPlatforms;
        const defaultGetPlatform = () => {
          return capCustomPlatform !== null ? capCustomPlatform.name : getPlatformId(win);
        };
        const getPlatform = ((_a = capPlatforms === null || capPlatforms === void 0 ? void 0 : capPlatforms.currentPlatform) === null || _a === void 0 ? void 0 : _a.getPlatform) || defaultGetPlatform;
        const defaultIsNativePlatform = () => getPlatform() !== "web";
        const isNativePlatform = ((_b = capPlatforms === null || capPlatforms === void 0 ? void 0 : capPlatforms.currentPlatform) === null || _b === void 0 ? void 0 : _b.isNativePlatform) || defaultIsNativePlatform;
        const defaultIsPluginAvailable = (pluginName) => {
          const plugin = registeredPlugins.get(pluginName);
          if (plugin === null || plugin === void 0 ? void 0 : plugin.platforms.has(getPlatform())) {
            return true;
          }
          if (getPluginHeader(pluginName)) {
            return true;
          }
          return false;
        };
        const isPluginAvailable = ((_c = capPlatforms === null || capPlatforms === void 0 ? void 0 : capPlatforms.currentPlatform) === null || _c === void 0 ? void 0 : _c.isPluginAvailable) || defaultIsPluginAvailable;
        const defaultGetPluginHeader = (pluginName) => {
          var _a2;
          return (_a2 = cap.PluginHeaders) === null || _a2 === void 0 ? void 0 : _a2.find((h) => h.name === pluginName);
        };
        const getPluginHeader = ((_d = capPlatforms === null || capPlatforms === void 0 ? void 0 : capPlatforms.currentPlatform) === null || _d === void 0 ? void 0 : _d.getPluginHeader) || defaultGetPluginHeader;
        const handleError = (err) => win.console.error(err);
        const pluginMethodNoop = (_target, prop, pluginName) => {
          return Promise.reject(`${pluginName} does not have an implementation of "${prop}".`);
        };
        const registeredPlugins = /* @__PURE__ */ new Map();
        const defaultRegisterPlugin = (pluginName, jsImplementations = {}) => {
          const registeredPlugin = registeredPlugins.get(pluginName);
          if (registeredPlugin) {
            console.warn(`Capacitor plugin "${pluginName}" already registered. Cannot register plugins twice.`);
            return registeredPlugin.proxy;
          }
          const platform = getPlatform();
          const pluginHeader = getPluginHeader(pluginName);
          let jsImplementation;
          const loadPluginImplementation = async () => {
            if (!jsImplementation && platform in jsImplementations) {
              jsImplementation = typeof jsImplementations[platform] === "function" ? jsImplementation = await jsImplementations[platform]() : jsImplementation = jsImplementations[platform];
            } else if (capCustomPlatform !== null && !jsImplementation && "web" in jsImplementations) {
              jsImplementation = typeof jsImplementations["web"] === "function" ? jsImplementation = await jsImplementations["web"]() : jsImplementation = jsImplementations["web"];
            }
            return jsImplementation;
          };
          const createPluginMethod = (impl, prop) => {
            var _a2, _b2;
            if (pluginHeader) {
              const methodHeader = pluginHeader === null || pluginHeader === void 0 ? void 0 : pluginHeader.methods.find((m) => prop === m.name);
              if (methodHeader) {
                if (methodHeader.rtype === "promise") {
                  return (options) => cap.nativePromise(pluginName, prop.toString(), options);
                } else {
                  return (options, callback) => cap.nativeCallback(pluginName, prop.toString(), options, callback);
                }
              } else if (impl) {
                return (_a2 = impl[prop]) === null || _a2 === void 0 ? void 0 : _a2.bind(impl);
              }
            } else if (impl) {
              return (_b2 = impl[prop]) === null || _b2 === void 0 ? void 0 : _b2.bind(impl);
            } else {
              throw new CapacitorException(`"${pluginName}" plugin is not implemented on ${platform}`, ExceptionCode.Unimplemented);
            }
          };
          const createPluginMethodWrapper = (prop) => {
            let remove;
            const wrapper = (...args) => {
              const p = loadPluginImplementation().then((impl) => {
                const fn = createPluginMethod(impl, prop);
                if (fn) {
                  const p2 = fn(...args);
                  remove = p2 === null || p2 === void 0 ? void 0 : p2.remove;
                  return p2;
                } else {
                  throw new CapacitorException(`"${pluginName}.${prop}()" is not implemented on ${platform}`, ExceptionCode.Unimplemented);
                }
              });
              if (prop === "addListener") {
                p.remove = async () => remove();
              }
              return p;
            };
            wrapper.toString = () => `${prop.toString()}() { [capacitor code] }`;
            Object.defineProperty(wrapper, "name", {
              value: prop,
              writable: false,
              configurable: false
            });
            return wrapper;
          };
          const addListener = createPluginMethodWrapper("addListener");
          const removeListener = createPluginMethodWrapper("removeListener");
          const addListenerNative = (eventName, callback) => {
            const call = addListener({ eventName }, callback);
            const remove = async () => {
              const callbackId = await call;
              removeListener({
                eventName,
                callbackId
              }, callback);
            };
            const p = new Promise((resolve) => call.then(() => resolve({ remove })));
            p.remove = async () => {
              console.warn(`Using addListener() without 'await' is deprecated.`);
              await remove();
            };
            return p;
          };
          const proxy = new Proxy({}, {
            get(_, prop) {
              switch (prop) {
                // https://github.com/facebook/react/issues/20030
                case "$$typeof":
                  return void 0;
                case "toJSON":
                  return () => ({});
                case "addListener":
                  return pluginHeader ? addListenerNative : addListener;
                case "removeListener":
                  return removeListener;
                default:
                  return createPluginMethodWrapper(prop);
              }
            }
          });
          Plugins2[pluginName] = proxy;
          registeredPlugins.set(pluginName, {
            name: pluginName,
            proxy,
            platforms: /* @__PURE__ */ new Set([
              ...Object.keys(jsImplementations),
              ...pluginHeader ? [platform] : []
            ])
          });
          return proxy;
        };
        const registerPlugin2 = ((_e = capPlatforms === null || capPlatforms === void 0 ? void 0 : capPlatforms.currentPlatform) === null || _e === void 0 ? void 0 : _e.registerPlugin) || defaultRegisterPlugin;
        if (!cap.convertFileSrc) {
          cap.convertFileSrc = (filePath) => filePath;
        }
        cap.getPlatform = getPlatform;
        cap.handleError = handleError;
        cap.isNativePlatform = isNativePlatform;
        cap.isPluginAvailable = isPluginAvailable;
        cap.pluginMethodNoop = pluginMethodNoop;
        cap.registerPlugin = registerPlugin2;
        cap.Exception = CapacitorException;
        cap.DEBUG = !!cap.DEBUG;
        cap.isLoggingEnabled = !!cap.isLoggingEnabled;
        cap.platform = cap.getPlatform();
        cap.isNative = cap.isNativePlatform();
        return cap;
      };
      initCapacitorGlobal = (win) => win.Capacitor = createCapacitor(win);
      Capacitor = /* @__PURE__ */ initCapacitorGlobal(typeof globalThis !== "undefined" ? globalThis : typeof self !== "undefined" ? self : typeof window !== "undefined" ? window : typeof global !== "undefined" ? global : {});
      registerPlugin = Capacitor.registerPlugin;
      Plugins = Capacitor.Plugins;
      WebPlugin = class {
        constructor(config) {
          this.listeners = {};
          this.retainedEventArguments = {};
          this.windowListeners = {};
          if (config) {
            console.warn(`Capacitor WebPlugin "${config.name}" config object was deprecated in v3 and will be removed in v4.`);
            this.config = config;
          }
        }
        addListener(eventName, listenerFunc) {
          let firstListener = false;
          const listeners = this.listeners[eventName];
          if (!listeners) {
            this.listeners[eventName] = [];
            firstListener = true;
          }
          this.listeners[eventName].push(listenerFunc);
          const windowListener = this.windowListeners[eventName];
          if (windowListener && !windowListener.registered) {
            this.addWindowListener(windowListener);
          }
          if (firstListener) {
            this.sendRetainedArgumentsForEvent(eventName);
          }
          const remove = async () => this.removeListener(eventName, listenerFunc);
          const p = Promise.resolve({ remove });
          return p;
        }
        async removeAllListeners() {
          this.listeners = {};
          for (const listener in this.windowListeners) {
            this.removeWindowListener(this.windowListeners[listener]);
          }
          this.windowListeners = {};
        }
        notifyListeners(eventName, data, retainUntilConsumed) {
          const listeners = this.listeners[eventName];
          if (!listeners) {
            if (retainUntilConsumed) {
              let args = this.retainedEventArguments[eventName];
              if (!args) {
                args = [];
              }
              args.push(data);
              this.retainedEventArguments[eventName] = args;
            }
            return;
          }
          listeners.forEach((listener) => listener(data));
        }
        hasListeners(eventName) {
          return !!this.listeners[eventName].length;
        }
        registerWindowListener(windowEventName, pluginEventName) {
          this.windowListeners[pluginEventName] = {
            registered: false,
            windowEventName,
            pluginEventName,
            handler: (event) => {
              this.notifyListeners(pluginEventName, event);
            }
          };
        }
        unimplemented(msg = "not implemented") {
          return new Capacitor.Exception(msg, ExceptionCode.Unimplemented);
        }
        unavailable(msg = "not available") {
          return new Capacitor.Exception(msg, ExceptionCode.Unavailable);
        }
        async removeListener(eventName, listenerFunc) {
          const listeners = this.listeners[eventName];
          if (!listeners) {
            return;
          }
          const index = listeners.indexOf(listenerFunc);
          this.listeners[eventName].splice(index, 1);
          if (!this.listeners[eventName].length) {
            this.removeWindowListener(this.windowListeners[eventName]);
          }
        }
        addWindowListener(handle) {
          window.addEventListener(handle.windowEventName, handle.handler);
          handle.registered = true;
        }
        removeWindowListener(handle) {
          if (!handle) {
            return;
          }
          window.removeEventListener(handle.windowEventName, handle.handler);
          handle.registered = false;
        }
        sendRetainedArgumentsForEvent(eventName) {
          const args = this.retainedEventArguments[eventName];
          if (!args) {
            return;
          }
          delete this.retainedEventArguments[eventName];
          args.forEach((arg) => {
            this.notifyListeners(eventName, arg);
          });
        }
      };
      encode = (str) => encodeURIComponent(str).replace(/%(2[346B]|5E|60|7C)/g, decodeURIComponent).replace(/[()]/g, escape);
      decode = (str) => str.replace(/(%[\dA-F]{2})+/gi, decodeURIComponent);
      CapacitorCookiesPluginWeb = class extends WebPlugin {
        async getCookies() {
          const cookies = document.cookie;
          const cookieMap = {};
          cookies.split(";").forEach((cookie) => {
            if (cookie.length <= 0)
              return;
            let [key, value] = cookie.replace(/=/, "CAP_COOKIE").split("CAP_COOKIE");
            key = decode(key).trim();
            value = decode(value).trim();
            cookieMap[key] = value;
          });
          return cookieMap;
        }
        async setCookie(options) {
          try {
            const encodedKey = encode(options.key);
            const encodedValue = encode(options.value);
            const expires = `; expires=${(options.expires || "").replace("expires=", "")}`;
            const path = (options.path || "/").replace("path=", "");
            const domain = options.url != null && options.url.length > 0 ? `domain=${options.url}` : "";
            document.cookie = `${encodedKey}=${encodedValue || ""}${expires}; path=${path}; ${domain};`;
          } catch (error) {
            return Promise.reject(error);
          }
        }
        async deleteCookie(options) {
          try {
            document.cookie = `${options.key}=; Max-Age=0`;
          } catch (error) {
            return Promise.reject(error);
          }
        }
        async clearCookies() {
          try {
            const cookies = document.cookie.split(";") || [];
            for (const cookie of cookies) {
              document.cookie = cookie.replace(/^ +/, "").replace(/=.*/, `=;expires=${(/* @__PURE__ */ new Date()).toUTCString()};path=/`);
            }
          } catch (error) {
            return Promise.reject(error);
          }
        }
        async clearAllCookies() {
          try {
            await this.clearCookies();
          } catch (error) {
            return Promise.reject(error);
          }
        }
      };
      CapacitorCookies = registerPlugin("CapacitorCookies", {
        web: () => new CapacitorCookiesPluginWeb()
      });
      readBlobAsBase64 = async (blob) => new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          const base64String = reader.result;
          resolve(base64String.indexOf(",") >= 0 ? base64String.split(",")[1] : base64String);
        };
        reader.onerror = (error) => reject(error);
        reader.readAsDataURL(blob);
      });
      normalizeHttpHeaders = (headers = {}) => {
        const originalKeys = Object.keys(headers);
        const loweredKeys = Object.keys(headers).map((k) => k.toLocaleLowerCase());
        const normalized = loweredKeys.reduce((acc, key, index) => {
          acc[key] = headers[originalKeys[index]];
          return acc;
        }, {});
        return normalized;
      };
      buildUrlParams = (params, shouldEncode = true) => {
        if (!params)
          return null;
        const output = Object.entries(params).reduce((accumulator, entry) => {
          const [key, value] = entry;
          let encodedValue;
          let item;
          if (Array.isArray(value)) {
            item = "";
            value.forEach((str) => {
              encodedValue = shouldEncode ? encodeURIComponent(str) : str;
              item += `${key}=${encodedValue}&`;
            });
            item.slice(0, -1);
          } else {
            encodedValue = shouldEncode ? encodeURIComponent(value) : value;
            item = `${key}=${encodedValue}`;
          }
          return `${accumulator}&${item}`;
        }, "");
        return output.substr(1);
      };
      buildRequestInit = (options, extra = {}) => {
        const output = Object.assign({ method: options.method || "GET", headers: options.headers }, extra);
        const headers = normalizeHttpHeaders(options.headers);
        const type = headers["content-type"] || "";
        if (typeof options.data === "string") {
          output.body = options.data;
        } else if (type.includes("application/x-www-form-urlencoded")) {
          const params = new URLSearchParams();
          for (const [key, value] of Object.entries(options.data || {})) {
            params.set(key, value);
          }
          output.body = params.toString();
        } else if (type.includes("multipart/form-data") || options.data instanceof FormData) {
          const form = new FormData();
          if (options.data instanceof FormData) {
            options.data.forEach((value, key) => {
              form.append(key, value);
            });
          } else {
            for (const key of Object.keys(options.data)) {
              form.append(key, options.data[key]);
            }
          }
          output.body = form;
          const headers2 = new Headers(output.headers);
          headers2.delete("content-type");
          output.headers = headers2;
        } else if (type.includes("application/json") || typeof options.data === "object") {
          output.body = JSON.stringify(options.data);
        }
        return output;
      };
      CapacitorHttpPluginWeb = class extends WebPlugin {
        /**
         * Perform an Http request given a set of options
         * @param options Options to build the HTTP request
         */
        async request(options) {
          const requestInit = buildRequestInit(options, options.webFetchExtra);
          const urlParams = buildUrlParams(options.params, options.shouldEncodeUrlParams);
          const url = urlParams ? `${options.url}?${urlParams}` : options.url;
          const response = await fetch(url, requestInit);
          const contentType = response.headers.get("content-type") || "";
          let { responseType = "text" } = response.ok ? options : {};
          if (contentType.includes("application/json")) {
            responseType = "json";
          }
          let data;
          let blob;
          switch (responseType) {
            case "arraybuffer":
            case "blob":
              blob = await response.blob();
              data = await readBlobAsBase64(blob);
              break;
            case "json":
              data = await response.json();
              break;
            case "document":
            case "text":
            default:
              data = await response.text();
          }
          const headers = {};
          response.headers.forEach((value, key) => {
            headers[key] = value;
          });
          return {
            data,
            headers,
            status: response.status,
            url: response.url
          };
        }
        /**
         * Perform an Http GET request given a set of options
         * @param options Options to build the HTTP request
         */
        async get(options) {
          return this.request(Object.assign(Object.assign({}, options), { method: "GET" }));
        }
        /**
         * Perform an Http POST request given a set of options
         * @param options Options to build the HTTP request
         */
        async post(options) {
          return this.request(Object.assign(Object.assign({}, options), { method: "POST" }));
        }
        /**
         * Perform an Http PUT request given a set of options
         * @param options Options to build the HTTP request
         */
        async put(options) {
          return this.request(Object.assign(Object.assign({}, options), { method: "PUT" }));
        }
        /**
         * Perform an Http PATCH request given a set of options
         * @param options Options to build the HTTP request
         */
        async patch(options) {
          return this.request(Object.assign(Object.assign({}, options), { method: "PATCH" }));
        }
        /**
         * Perform an Http DELETE request given a set of options
         * @param options Options to build the HTTP request
         */
        async delete(options) {
          return this.request(Object.assign(Object.assign({}, options), { method: "DELETE" }));
        }
      };
      CapacitorHttp = registerPlugin("CapacitorHttp", {
        web: () => new CapacitorHttpPluginWeb()
      });
    }
  });

  // node_modules/@capacitor-community/bluetooth-le/dist/esm/conversion.js
  function numbersToDataView(value) {
    return new DataView(Uint8Array.from(value).buffer);
  }
  function dataViewToNumbers(value) {
    return Array.from(new Uint8Array(value.buffer, value.byteOffset, value.byteLength));
  }
  function numberToUUID(value) {
    return `0000${value.toString(16).padStart(4, "0")}-0000-1000-8000-00805f9b34fb`;
  }
  function hexStringToDataView(hex) {
    const bin = [];
    let i, c, isEmpty = 1, buffer = 0;
    for (i = 0; i < hex.length; i++) {
      c = hex.charCodeAt(i);
      if (c > 47 && c < 58 || c > 64 && c < 71 || c > 96 && c < 103) {
        buffer = buffer << 4 ^ (c > 64 ? c + 9 : c) & 15;
        if (isEmpty ^= 1) {
          bin.push(buffer & 255);
        }
      }
    }
    return numbersToDataView(bin);
  }
  function dataViewToHexString(value) {
    return dataViewToNumbers(value).map((n) => {
      let s = n.toString(16);
      if (s.length == 1) {
        s = "0" + s;
      }
      return s;
    }).join(" ");
  }
  function webUUIDToString(uuid) {
    if (typeof uuid === "string") {
      return uuid;
    } else if (typeof uuid === "number") {
      return numberToUUID(uuid);
    } else {
      throw new Error("Invalid UUID");
    }
  }
  function mapToObject(map) {
    const obj = {};
    if (!map) {
      return void 0;
    }
    map.forEach((value, key) => {
      obj[key.toString()] = value;
    });
    return obj;
  }
  var init_conversion = __esm({
    "node_modules/@capacitor-community/bluetooth-le/dist/esm/conversion.js"() {
    }
  });

  // node_modules/@capacitor-community/bluetooth-le/dist/esm/timeout.js
  async function runWithTimeout(promise, time, exception) {
    let timer;
    return Promise.race([
      promise,
      new Promise((_, reject) => {
        timer = setTimeout(() => reject(exception), time);
      })
    ]).finally(() => clearTimeout(timer));
  }
  var init_timeout = __esm({
    "node_modules/@capacitor-community/bluetooth-le/dist/esm/timeout.js"() {
    }
  });

  // node_modules/@capacitor-community/bluetooth-le/dist/esm/web.js
  var web_exports = {};
  __export(web_exports, {
    BluetoothLeWeb: () => BluetoothLeWeb
  });
  var BluetoothLeWeb;
  var init_web = __esm({
    "node_modules/@capacitor-community/bluetooth-le/dist/esm/web.js"() {
      init_dist();
      init_conversion();
      init_timeout();
      BluetoothLeWeb = class extends WebPlugin {
        constructor() {
          super(...arguments);
          this.deviceMap = /* @__PURE__ */ new Map();
          this.discoveredDevices = /* @__PURE__ */ new Map();
          this.scan = null;
          this.DEFAULT_CONNECTION_TIMEOUT = 1e4;
          this.onAdvertisementReceivedCallback = this.onAdvertisementReceived.bind(this);
          this.onDisconnectedCallback = this.onDisconnected.bind(this);
          this.onCharacteristicValueChangedCallback = this.onCharacteristicValueChanged.bind(this);
        }
        async initialize() {
          if (typeof navigator === "undefined" || !navigator.bluetooth) {
            throw this.unavailable("Web Bluetooth API not available in this browser.");
          }
          const isAvailable = await navigator.bluetooth.getAvailability();
          if (!isAvailable) {
            throw this.unavailable("No Bluetooth radio available.");
          }
        }
        async isEnabled() {
          return { value: true };
        }
        async requestEnable() {
          throw this.unavailable("requestEnable is not available on web.");
        }
        async enable() {
          throw this.unavailable("enable is not available on web.");
        }
        async disable() {
          throw this.unavailable("disable is not available on web.");
        }
        async startEnabledNotifications() {
        }
        async stopEnabledNotifications() {
        }
        async isLocationEnabled() {
          throw this.unavailable("isLocationEnabled is not available on web.");
        }
        async openLocationSettings() {
          throw this.unavailable("openLocationSettings is not available on web.");
        }
        async openBluetoothSettings() {
          throw this.unavailable("openBluetoothSettings is not available on web.");
        }
        async openAppSettings() {
          throw this.unavailable("openAppSettings is not available on web.");
        }
        async setDisplayStrings() {
        }
        async requestDevice(options) {
          const filters = this.getFilters(options);
          const device = await navigator.bluetooth.requestDevice({
            filters: filters.length ? filters : void 0,
            optionalServices: options === null || options === void 0 ? void 0 : options.optionalServices,
            acceptAllDevices: filters.length === 0
          });
          this.deviceMap.set(device.id, device);
          const bleDevice = this.getBleDevice(device);
          return bleDevice;
        }
        async requestLEScan(options) {
          this.requestBleDeviceOptions = options;
          const filters = this.getFilters(options);
          await this.stopLEScan();
          this.discoveredDevices = /* @__PURE__ */ new Map();
          navigator.bluetooth.removeEventListener("advertisementreceived", this.onAdvertisementReceivedCallback);
          navigator.bluetooth.addEventListener("advertisementreceived", this.onAdvertisementReceivedCallback);
          this.scan = await navigator.bluetooth.requestLEScan({
            filters: filters.length ? filters : void 0,
            acceptAllAdvertisements: filters.length === 0,
            keepRepeatedDevices: options === null || options === void 0 ? void 0 : options.allowDuplicates
          });
        }
        onAdvertisementReceived(event) {
          var _a, _b;
          const deviceId = event.device.id;
          this.deviceMap.set(deviceId, event.device);
          const isNew = !this.discoveredDevices.has(deviceId);
          if (isNew || ((_a = this.requestBleDeviceOptions) === null || _a === void 0 ? void 0 : _a.allowDuplicates)) {
            this.discoveredDevices.set(deviceId, true);
            const device = this.getBleDevice(event.device);
            const result = {
              device,
              localName: device.name,
              rssi: event.rssi,
              txPower: event.txPower,
              manufacturerData: mapToObject(event.manufacturerData),
              serviceData: mapToObject(event.serviceData),
              uuids: (_b = event.uuids) === null || _b === void 0 ? void 0 : _b.map(webUUIDToString)
            };
            this.notifyListeners("onScanResult", result);
          }
        }
        async stopLEScan() {
          var _a;
          if ((_a = this.scan) === null || _a === void 0 ? void 0 : _a.active) {
            this.scan.stop();
          }
          this.scan = null;
        }
        async getDevices(options) {
          const devices = await navigator.bluetooth.getDevices();
          const bleDevices = devices.filter((device) => options.deviceIds.includes(device.id)).map((device) => {
            this.deviceMap.set(device.id, device);
            const bleDevice = this.getBleDevice(device);
            return bleDevice;
          });
          return { devices: bleDevices };
        }
        async getConnectedDevices(_options) {
          const devices = await navigator.bluetooth.getDevices();
          const bleDevices = devices.filter((device) => {
            var _a;
            return (_a = device.gatt) === null || _a === void 0 ? void 0 : _a.connected;
          }).map((device) => {
            this.deviceMap.set(device.id, device);
            const bleDevice = this.getBleDevice(device);
            return bleDevice;
          });
          return { devices: bleDevices };
        }
        async getBondedDevices() {
          return {};
        }
        async connect(options) {
          var _a, _b;
          const device = this.getDeviceFromMap(options.deviceId);
          device.removeEventListener("gattserverdisconnected", this.onDisconnectedCallback);
          device.addEventListener("gattserverdisconnected", this.onDisconnectedCallback);
          const timeoutError = /* @__PURE__ */ Symbol();
          if (device.gatt === void 0) {
            throw new Error("No gatt server available.");
          }
          try {
            const timeout = (_a = options.timeout) !== null && _a !== void 0 ? _a : this.DEFAULT_CONNECTION_TIMEOUT;
            await runWithTimeout(device.gatt.connect(), timeout, timeoutError);
          } catch (error) {
            await ((_b = device.gatt) === null || _b === void 0 ? void 0 : _b.disconnect());
            if (error === timeoutError) {
              throw new Error("Connection timeout");
            } else {
              throw error;
            }
          }
        }
        onDisconnected(event) {
          const deviceId = event.target.id;
          const key = `disconnected|${deviceId}`;
          this.notifyListeners(key, null);
        }
        async createBond(_options) {
          throw this.unavailable("createBond is not available on web.");
        }
        async isBonded(_options) {
          throw this.unavailable("isBonded is not available on web.");
        }
        async disconnect(options) {
          var _a;
          (_a = this.getDeviceFromMap(options.deviceId).gatt) === null || _a === void 0 ? void 0 : _a.disconnect();
        }
        async getServices(options) {
          var _a, _b;
          const services = (_b = await ((_a = this.getDeviceFromMap(options.deviceId).gatt) === null || _a === void 0 ? void 0 : _a.getPrimaryServices())) !== null && _b !== void 0 ? _b : [];
          const bleServices = [];
          for (const service of services) {
            const characteristics = await service.getCharacteristics();
            const bleCharacteristics = [];
            for (const characteristic of characteristics) {
              bleCharacteristics.push({
                uuid: characteristic.uuid,
                properties: this.getProperties(characteristic),
                descriptors: await this.getDescriptors(characteristic)
              });
            }
            bleServices.push({ uuid: service.uuid, characteristics: bleCharacteristics });
          }
          return { services: bleServices };
        }
        async getDescriptors(characteristic) {
          try {
            const descriptors = await characteristic.getDescriptors();
            return descriptors.map((descriptor) => ({
              uuid: descriptor.uuid
            }));
          } catch (_a) {
            return [];
          }
        }
        getProperties(characteristic) {
          return {
            broadcast: characteristic.properties.broadcast,
            read: characteristic.properties.read,
            writeWithoutResponse: characteristic.properties.writeWithoutResponse,
            write: characteristic.properties.write,
            notify: characteristic.properties.notify,
            indicate: characteristic.properties.indicate,
            authenticatedSignedWrites: characteristic.properties.authenticatedSignedWrites,
            reliableWrite: characteristic.properties.reliableWrite,
            writableAuxiliaries: characteristic.properties.writableAuxiliaries
          };
        }
        async getCharacteristic(options) {
          var _a;
          const service = await ((_a = this.getDeviceFromMap(options.deviceId).gatt) === null || _a === void 0 ? void 0 : _a.getPrimaryService(options === null || options === void 0 ? void 0 : options.service));
          return service === null || service === void 0 ? void 0 : service.getCharacteristic(options === null || options === void 0 ? void 0 : options.characteristic);
        }
        async getDescriptor(options) {
          const characteristic = await this.getCharacteristic(options);
          return characteristic === null || characteristic === void 0 ? void 0 : characteristic.getDescriptor(options === null || options === void 0 ? void 0 : options.descriptor);
        }
        async discoverServices(_options) {
          throw this.unavailable("discoverServices is not available on web.");
        }
        async getMtu(_options) {
          throw this.unavailable("getMtu is not available on web.");
        }
        async requestConnectionPriority(_options) {
          throw this.unavailable("requestConnectionPriority is not available on web.");
        }
        async readRssi(_options) {
          throw this.unavailable("readRssi is not available on web.");
        }
        async read(options) {
          const characteristic = await this.getCharacteristic(options);
          const value = await (characteristic === null || characteristic === void 0 ? void 0 : characteristic.readValue());
          return { value };
        }
        async write(options) {
          const characteristic = await this.getCharacteristic(options);
          let dataView;
          if (typeof options.value === "string") {
            dataView = hexStringToDataView(options.value);
          } else {
            dataView = options.value;
          }
          await (characteristic === null || characteristic === void 0 ? void 0 : characteristic.writeValueWithResponse(dataView));
        }
        async writeWithoutResponse(options) {
          const characteristic = await this.getCharacteristic(options);
          let dataView;
          if (typeof options.value === "string") {
            dataView = hexStringToDataView(options.value);
          } else {
            dataView = options.value;
          }
          await (characteristic === null || characteristic === void 0 ? void 0 : characteristic.writeValueWithoutResponse(dataView));
        }
        async readDescriptor(options) {
          const descriptor = await this.getDescriptor(options);
          const value = await (descriptor === null || descriptor === void 0 ? void 0 : descriptor.readValue());
          return { value };
        }
        async writeDescriptor(options) {
          const descriptor = await this.getDescriptor(options);
          let dataView;
          if (typeof options.value === "string") {
            dataView = hexStringToDataView(options.value);
          } else {
            dataView = options.value;
          }
          await (descriptor === null || descriptor === void 0 ? void 0 : descriptor.writeValue(dataView));
        }
        async startNotifications(options) {
          const characteristic = await this.getCharacteristic(options);
          characteristic === null || characteristic === void 0 ? void 0 : characteristic.removeEventListener("characteristicvaluechanged", this.onCharacteristicValueChangedCallback);
          characteristic === null || characteristic === void 0 ? void 0 : characteristic.addEventListener("characteristicvaluechanged", this.onCharacteristicValueChangedCallback);
          await (characteristic === null || characteristic === void 0 ? void 0 : characteristic.startNotifications());
        }
        onCharacteristicValueChanged(event) {
          var _a, _b;
          const characteristic = event.target;
          const key = `notification|${(_a = characteristic.service) === null || _a === void 0 ? void 0 : _a.device.id}|${(_b = characteristic.service) === null || _b === void 0 ? void 0 : _b.uuid}|${characteristic.uuid}`;
          this.notifyListeners(key, {
            value: characteristic.value
          });
        }
        async stopNotifications(options) {
          const characteristic = await this.getCharacteristic(options);
          await (characteristic === null || characteristic === void 0 ? void 0 : characteristic.stopNotifications());
        }
        getFilters(options) {
          var _a;
          const filters = [];
          for (const service of (_a = options === null || options === void 0 ? void 0 : options.services) !== null && _a !== void 0 ? _a : []) {
            filters.push({
              services: [service],
              name: options === null || options === void 0 ? void 0 : options.name,
              namePrefix: options === null || options === void 0 ? void 0 : options.namePrefix
            });
          }
          if (((options === null || options === void 0 ? void 0 : options.name) || (options === null || options === void 0 ? void 0 : options.namePrefix)) && filters.length === 0) {
            filters.push({
              name: options.name,
              namePrefix: options.namePrefix
            });
          }
          return filters;
        }
        getDeviceFromMap(deviceId) {
          const device = this.deviceMap.get(deviceId);
          if (device === void 0) {
            throw new Error('Device not found. Call "requestDevice", "requestLEScan" or "getDevices" first.');
          }
          return device;
        }
        getBleDevice(device) {
          var _a;
          const bleDevice = {
            deviceId: device.id,
            // use undefined instead of null if name is not available
            name: (_a = device.name) !== null && _a !== void 0 ? _a : void 0
          };
          return bleDevice;
        }
      };
    }
  });

  // node_modules/@capacitor-community/bluetooth-le/dist/esm/definitions.js
  var ScanMode;
  (function(ScanMode2) {
    ScanMode2[ScanMode2["SCAN_MODE_LOW_POWER"] = 0] = "SCAN_MODE_LOW_POWER";
    ScanMode2[ScanMode2["SCAN_MODE_BALANCED"] = 1] = "SCAN_MODE_BALANCED";
    ScanMode2[ScanMode2["SCAN_MODE_LOW_LATENCY"] = 2] = "SCAN_MODE_LOW_LATENCY";
  })(ScanMode || (ScanMode = {}));
  var ConnectionPriority;
  (function(ConnectionPriority2) {
    ConnectionPriority2[ConnectionPriority2["CONNECTION_PRIORITY_BALANCED"] = 0] = "CONNECTION_PRIORITY_BALANCED";
    ConnectionPriority2[ConnectionPriority2["CONNECTION_PRIORITY_HIGH"] = 1] = "CONNECTION_PRIORITY_HIGH";
    ConnectionPriority2[ConnectionPriority2["CONNECTION_PRIORITY_LOW_POWER"] = 2] = "CONNECTION_PRIORITY_LOW_POWER";
  })(ConnectionPriority || (ConnectionPriority = {}));

  // node_modules/@capacitor-community/bluetooth-le/dist/esm/bleClient.js
  init_dist();
  init_conversion();

  // node_modules/@capacitor-community/bluetooth-le/dist/esm/plugin.js
  init_dist();
  var BluetoothLe = registerPlugin("BluetoothLe", {
    web: () => Promise.resolve().then(() => (init_web(), web_exports)).then((m) => new m.BluetoothLeWeb())
  });

  // node_modules/@capacitor-community/bluetooth-le/dist/esm/queue.js
  var makeQueue = () => {
    let currentTask = Promise.resolve();
    return (fn) => new Promise((resolve, reject) => {
      currentTask = currentTask.then(() => fn()).then(resolve).catch(reject);
    });
  };
  function getQueue(enabled) {
    if (enabled) {
      return makeQueue();
    }
    return (fn) => fn();
  }

  // node_modules/@capacitor-community/bluetooth-le/dist/esm/validators.js
  function parseUUID(uuid) {
    if (typeof uuid !== "string") {
      throw new Error(`Invalid UUID type ${typeof uuid}. Expected string.`);
    }
    uuid = uuid.toLowerCase();
    const is128BitUuid = uuid.search(/^[0-9a-f]{8}\b-[0-9a-f]{4}\b-[0-9a-f]{4}\b-[0-9a-f]{4}\b-[0-9a-f]{12}$/) >= 0;
    if (!is128BitUuid) {
      throw new Error(`Invalid UUID format ${uuid}. Expected 128 bit string (e.g. "0000180d-0000-1000-8000-00805f9b34fb").`);
    }
    return uuid;
  }

  // node_modules/@capacitor-community/bluetooth-le/dist/esm/bleClient.js
  var BleClientClass = class {
    constructor() {
      this.scanListener = null;
      this.eventListeners = /* @__PURE__ */ new Map();
      this.queue = getQueue(true);
    }
    enableQueue() {
      this.queue = getQueue(true);
    }
    disableQueue() {
      this.queue = getQueue(false);
    }
    async initialize(options) {
      await this.queue(async () => {
        await BluetoothLe.initialize(options);
      });
    }
    async isEnabled() {
      const enabled = await this.queue(async () => {
        const result = await BluetoothLe.isEnabled();
        return result.value;
      });
      return enabled;
    }
    async requestEnable() {
      await this.queue(async () => {
        await BluetoothLe.requestEnable();
      });
    }
    async enable() {
      await this.queue(async () => {
        await BluetoothLe.enable();
      });
    }
    async disable() {
      await this.queue(async () => {
        await BluetoothLe.disable();
      });
    }
    async startEnabledNotifications(callback) {
      await this.queue(async () => {
        var _a;
        const key = `onEnabledChanged`;
        await ((_a = this.eventListeners.get(key)) === null || _a === void 0 ? void 0 : _a.remove());
        const listener = await BluetoothLe.addListener(key, (result) => {
          callback(result.value);
        });
        this.eventListeners.set(key, listener);
        await BluetoothLe.startEnabledNotifications();
      });
    }
    async stopEnabledNotifications() {
      await this.queue(async () => {
        var _a;
        const key = `onEnabledChanged`;
        await ((_a = this.eventListeners.get(key)) === null || _a === void 0 ? void 0 : _a.remove());
        this.eventListeners.delete(key);
        await BluetoothLe.stopEnabledNotifications();
      });
    }
    async isLocationEnabled() {
      const enabled = await this.queue(async () => {
        const result = await BluetoothLe.isLocationEnabled();
        return result.value;
      });
      return enabled;
    }
    async openLocationSettings() {
      await this.queue(async () => {
        await BluetoothLe.openLocationSettings();
      });
    }
    async openBluetoothSettings() {
      await this.queue(async () => {
        await BluetoothLe.openBluetoothSettings();
      });
    }
    async openAppSettings() {
      await this.queue(async () => {
        await BluetoothLe.openAppSettings();
      });
    }
    async setDisplayStrings(displayStrings) {
      await this.queue(async () => {
        await BluetoothLe.setDisplayStrings(displayStrings);
      });
    }
    async requestDevice(options) {
      options = options ? this.validateRequestBleDeviceOptions(options) : void 0;
      const result = await this.queue(async () => {
        const device = await BluetoothLe.requestDevice(options);
        return device;
      });
      return result;
    }
    async requestLEScan(options, callback) {
      options = this.validateRequestBleDeviceOptions(options);
      await this.queue(async () => {
        var _a;
        await ((_a = this.scanListener) === null || _a === void 0 ? void 0 : _a.remove());
        this.scanListener = await BluetoothLe.addListener("onScanResult", (resultInternal) => {
          const result = Object.assign(Object.assign({}, resultInternal), { manufacturerData: this.convertObject(resultInternal.manufacturerData), serviceData: this.convertObject(resultInternal.serviceData), rawAdvertisement: resultInternal.rawAdvertisement ? this.convertValue(resultInternal.rawAdvertisement) : void 0 });
          callback(result);
        });
        await BluetoothLe.requestLEScan(options);
      });
    }
    async stopLEScan() {
      await this.queue(async () => {
        var _a;
        await ((_a = this.scanListener) === null || _a === void 0 ? void 0 : _a.remove());
        this.scanListener = null;
        await BluetoothLe.stopLEScan();
      });
    }
    async getDevices(deviceIds) {
      if (!Array.isArray(deviceIds)) {
        throw new Error("deviceIds must be an array");
      }
      return this.queue(async () => {
        const result = await BluetoothLe.getDevices({ deviceIds });
        return result.devices;
      });
    }
    async getConnectedDevices(services) {
      if (!Array.isArray(services)) {
        throw new Error("services must be an array");
      }
      services = services.map(parseUUID);
      return this.queue(async () => {
        const result = await BluetoothLe.getConnectedDevices({ services });
        return result.devices;
      });
    }
    async getBondedDevices() {
      return this.queue(async () => {
        const result = await BluetoothLe.getBondedDevices();
        return result.devices;
      });
    }
    async connect(deviceId, onDisconnect, options) {
      await this.queue(async () => {
        var _a;
        if (onDisconnect) {
          const key = `disconnected|${deviceId}`;
          await ((_a = this.eventListeners.get(key)) === null || _a === void 0 ? void 0 : _a.remove());
          const listener = await BluetoothLe.addListener(key, () => {
            onDisconnect(deviceId);
          });
          this.eventListeners.set(key, listener);
        }
        await BluetoothLe.connect(Object.assign({ deviceId }, options));
      });
    }
    async createBond(deviceId, options) {
      await this.queue(async () => {
        await BluetoothLe.createBond(Object.assign({ deviceId }, options));
      });
    }
    async isBonded(deviceId) {
      const isBonded = await this.queue(async () => {
        const result = await BluetoothLe.isBonded({ deviceId });
        return result.value;
      });
      return isBonded;
    }
    async disconnect(deviceId) {
      await this.queue(async () => {
        await BluetoothLe.disconnect({ deviceId });
      });
    }
    async getServices(deviceId) {
      const services = await this.queue(async () => {
        const result = await BluetoothLe.getServices({ deviceId });
        return result.services;
      });
      return services;
    }
    async discoverServices(deviceId) {
      await this.queue(async () => {
        await BluetoothLe.discoverServices({ deviceId });
      });
    }
    async getMtu(deviceId) {
      const value = await this.queue(async () => {
        const result = await BluetoothLe.getMtu({ deviceId });
        return result.value;
      });
      return value;
    }
    async requestConnectionPriority(deviceId, connectionPriority) {
      await this.queue(async () => {
        await BluetoothLe.requestConnectionPriority({ deviceId, connectionPriority });
      });
    }
    async readRssi(deviceId) {
      const value = await this.queue(async () => {
        const result = await BluetoothLe.readRssi({ deviceId });
        return parseFloat(result.value);
      });
      return value;
    }
    async read(deviceId, service, characteristic, options) {
      service = parseUUID(service);
      characteristic = parseUUID(characteristic);
      const value = await this.queue(async () => {
        const result = await BluetoothLe.read(Object.assign({
          deviceId,
          service,
          characteristic
        }, options));
        return this.convertValue(result.value);
      });
      return value;
    }
    async write(deviceId, service, characteristic, value, options) {
      service = parseUUID(service);
      characteristic = parseUUID(characteristic);
      return this.queue(async () => {
        if (!(value === null || value === void 0 ? void 0 : value.buffer)) {
          throw new Error("Invalid data.");
        }
        let writeValue = value;
        if (Capacitor.getPlatform() !== "web") {
          writeValue = dataViewToHexString(value);
        }
        await BluetoothLe.write(Object.assign({
          deviceId,
          service,
          characteristic,
          value: writeValue
        }, options));
      });
    }
    async writeWithoutResponse(deviceId, service, characteristic, value, options) {
      service = parseUUID(service);
      characteristic = parseUUID(characteristic);
      await this.queue(async () => {
        if (!(value === null || value === void 0 ? void 0 : value.buffer)) {
          throw new Error("Invalid data.");
        }
        let writeValue = value;
        if (Capacitor.getPlatform() !== "web") {
          writeValue = dataViewToHexString(value);
        }
        await BluetoothLe.writeWithoutResponse(Object.assign({
          deviceId,
          service,
          characteristic,
          value: writeValue
        }, options));
      });
    }
    async readDescriptor(deviceId, service, characteristic, descriptor, options) {
      service = parseUUID(service);
      characteristic = parseUUID(characteristic);
      descriptor = parseUUID(descriptor);
      const value = await this.queue(async () => {
        const result = await BluetoothLe.readDescriptor(Object.assign({
          deviceId,
          service,
          characteristic,
          descriptor
        }, options));
        return this.convertValue(result.value);
      });
      return value;
    }
    async writeDescriptor(deviceId, service, characteristic, descriptor, value, options) {
      service = parseUUID(service);
      characteristic = parseUUID(characteristic);
      descriptor = parseUUID(descriptor);
      return this.queue(async () => {
        if (!(value === null || value === void 0 ? void 0 : value.buffer)) {
          throw new Error("Invalid data.");
        }
        let writeValue = value;
        if (Capacitor.getPlatform() !== "web") {
          writeValue = dataViewToHexString(value);
        }
        await BluetoothLe.writeDescriptor(Object.assign({
          deviceId,
          service,
          characteristic,
          descriptor,
          value: writeValue
        }, options));
      });
    }
    async startNotifications(deviceId, service, characteristic, callback) {
      service = parseUUID(service);
      characteristic = parseUUID(characteristic);
      await this.queue(async () => {
        var _a;
        const key = `notification|${deviceId}|${service}|${characteristic}`;
        await ((_a = this.eventListeners.get(key)) === null || _a === void 0 ? void 0 : _a.remove());
        const listener = await BluetoothLe.addListener(key, (event) => {
          callback(this.convertValue(event === null || event === void 0 ? void 0 : event.value));
        });
        this.eventListeners.set(key, listener);
        await BluetoothLe.startNotifications({
          deviceId,
          service,
          characteristic
        });
      });
    }
    async stopNotifications(deviceId, service, characteristic) {
      service = parseUUID(service);
      characteristic = parseUUID(characteristic);
      await this.queue(async () => {
        var _a;
        const key = `notification|${deviceId}|${service}|${characteristic}`;
        await ((_a = this.eventListeners.get(key)) === null || _a === void 0 ? void 0 : _a.remove());
        this.eventListeners.delete(key);
        await BluetoothLe.stopNotifications({
          deviceId,
          service,
          characteristic
        });
      });
    }
    validateRequestBleDeviceOptions(options) {
      if (options.services) {
        options.services = options.services.map(parseUUID);
      }
      if (options.optionalServices) {
        options.optionalServices = options.optionalServices.map(parseUUID);
      }
      return options;
    }
    convertValue(value) {
      if (typeof value === "string") {
        return hexStringToDataView(value);
      } else if (value === void 0) {
        return new DataView(new ArrayBuffer(0));
      }
      return value;
    }
    convertObject(obj) {
      if (obj === void 0) {
        return void 0;
      }
      const result = {};
      for (const key of Object.keys(obj)) {
        result[key] = this.convertValue(obj[key]);
      }
      return result;
    }
  };
  var BleClient = new BleClientClass();

  // node_modules/@capacitor-community/bluetooth-le/dist/esm/index.js
  init_conversion();

  // src/ports.js
  init_dist();

  // src/battle.js
  var RULE_VERSION = 3;
  var DECK_SIZE = 6;
  var DECK_COST_CAP = 20;
  var MAX_COPIES = 2;
  var MAX_ROUNDS = 20;
  var rarityRules = {
    Common: { cost: 1, budget: 330 },
    Uncommon: { cost: 2, budget: 380 },
    Rare: { cost: 4, budget: 430 },
    Epic: { cost: 6, budget: 490 },
    Legendary: { cost: 7, budget: 560 }
  };
  var statKeys = ["health", "attack", "defense", "specialAttack", "specialDefense", "speed"];
  function rarityCost(rarity) {
    return rarityRules[rarity]?.cost ?? Infinity;
  }
  function rarityBudget(rarity) {
    return rarityRules[rarity]?.budget ?? 0;
  }
  function validateDeck(deck, costOverrides) {
    const errors = [];
    if (!Array.isArray(deck) || deck.length !== DECK_SIZE) {
      errors.push(`Choose exactly ${DECK_SIZE} cards.`);
      return errors;
    }
    const costFor = (rarity) => costOverrides?.[rarity] ?? rarityCost(rarity);
    const deckCost = deck.reduce((total, card) => total + costFor(card.rarity), 0);
    if (deckCost > DECK_COST_CAP) {
      errors.push(`Deck cost ${deckCost} exceeds the ${DECK_COST_CAP}-point cap.`);
    }
    const copies = /* @__PURE__ */ new Map();
    deck.forEach((card, index) => {
      const label = card.name || `Card ${index + 1}`;
      copies.set(label, (copies.get(label) || 0) + 1);
      if (!rarityRules[card.rarity]) {
        errors.push(`${label} has an unknown rarity.`);
        return;
      }
      const stats = statKeys.map((key) => card.stats?.[key]);
      if (stats.some((stat) => !Number.isInteger(stat) || stat < 10 || stat > 150)) {
        errors.push(`${label} must have six whole-number stats between 10 and 150.`);
        return;
      }
      const budget = rarityBudget(card.rarity);
      const total = stats.reduce((sum, stat) => sum + stat, 0);
      if (total > budget) {
        errors.push(`${label} uses ${total} stat points; ${card.rarity} allows ${budget}.`);
      }
    });
    for (const [name, count] of copies) {
      if (count > MAX_COPIES) {
        errors.push(`${name} appears ${count} times; at most ${MAX_COPIES} copies are allowed.`);
      }
    }
    return [...new Set(errors)];
  }
  function nextRandom(state) {
    let value = state >>> 0;
    value ^= value << 13;
    value ^= value >>> 17;
    value ^= value << 5;
    value >>>= 0;
    return [value, value / 4294967296];
  }
  function seededState(seed) {
    const value = Number(seed) >>> 0;
    return value === 0 ? 1831565813 : value;
  }
  function damageFor(attacker, defender, variance) {
    const physical = attacker.attack >= attacker.specialAttack;
    const attack = Math.max(attacker.attack, attacker.specialAttack);
    const defense = physical ? defender.defense : defender.specialDefense;
    return Math.max(1, Math.round(attack * (100 / (100 + defense)) * 0.35 * (1 + variance)));
  }
  function resolveDuel(state, originalA, originalB) {
    let next = nextRandom(state);
    state = next[0];
    const coinAFirst = next[1] < 0.5;
    let hpA = originalA.health;
    let hpB = originalB.health;
    for (let round = 1; round <= MAX_ROUNDS; round += 1) {
      const aFirst = originalA.speed === originalB.speed ? coinAFirst : originalA.speed > originalB.speed;
      const first = aFirst ? originalA : originalB;
      const second = aFirst ? originalB : originalA;
      const firstHp = aFirst ? hpB : hpA;
      const secondHp = aFirst ? hpA : hpB;
      const firstDamageRoll = nextRandom(state);
      state = firstDamageRoll[0];
      const afterFirst = firstHp - damageFor(first, second, firstDamageRoll[1] * 0.16 - 0.08);
      let updatedFirstHp = afterFirst;
      let updatedSecondHp = secondHp;
      if (afterFirst > 0) {
        const secondDamageRoll = nextRandom(state);
        state = secondDamageRoll[0];
        updatedSecondHp -= damageFor(second, first, secondDamageRoll[1] * 0.16 - 0.08);
      }
      if (aFirst) {
        hpA = updatedSecondHp;
        hpB = updatedFirstHp;
      } else {
        hpA = updatedFirstHp;
        hpB = updatedSecondHp;
      }
      if (hpA <= 0 || hpB <= 0) {
        const winner2 = hpA <= 0 && hpB <= 0 ? "draw" : hpA > 0 ? "A" : "B";
        return [{ winner: winner2, rounds: round, hpA: Math.max(0, hpA), hpB: Math.max(0, hpB) }, state];
      }
    }
    const remainingA = hpA * originalB.health;
    const remainingB = hpB * originalA.health;
    const winner = remainingA === remainingB ? originalA.speed === originalB.speed ? "draw" : originalA.speed > originalB.speed ? "A" : "B" : remainingA > remainingB ? "A" : "B";
    return [{ winner, rounds: MAX_ROUNDS, hpA, hpB }, state];
  }
  function resolveBattle(seed, deckA, deckB, costOverrides) {
    if (deckA.length !== DECK_SIZE || deckB.length !== DECK_SIZE) {
      throw new Error(`Battle requires two ${DECK_SIZE}-card decks.`);
    }
    const validation = [...validateDeck(deckA, costOverrides), ...validateDeck(deckB, costOverrides)];
    if (validation.length > 0) {
      throw new Error(`Battle deck validation failed: ${validation.join(" ")}`);
    }
    let state = seededState(seed);
    const duels = [];
    let scoreA = 0;
    let scoreB = 0;
    for (let index = 0; index < DECK_SIZE; index += 1) {
      let duel;
      [duel, state] = resolveDuel(state, deckA[index].stats, deckB[index].stats);
      let duelScoreA = 0.5;
      let duelScoreB = 0.5;
      if (duel.winner === "A") {
        const remainingHealth = duel.hpA / deckA[index].stats.health;
        duelScoreA = 0.5 + 0.5 * remainingHealth;
        duelScoreB = 0.5 - 0.5 * remainingHealth;
      } else if (duel.winner === "B") {
        const remainingHealth = duel.hpB / deckB[index].stats.health;
        duelScoreB = 0.5 + 0.5 * remainingHealth;
        duelScoreA = 0.5 - 0.5 * remainingHealth;
      }
      duel.scoreA = duelScoreA;
      duel.scoreB = duelScoreB;
      duels.push(duel);
      scoreA += duelScoreA;
      scoreB += duelScoreB;
    }
    const speedA = deckA.reduce((sum, card) => sum + card.stats.speed, 0);
    const speedB = deckB.reduce((sum, card) => sum + card.stats.speed, 0);
    const winner = scoreA > scoreB ? "A" : scoreB > scoreA ? "B" : speedA === speedB ? "draw" : speedA > speedB ? "A" : "B";
    const prizeRoll = nextRandom(state);
    return {
      scoreA,
      scoreB,
      winner,
      prizeIndex: Math.floor(prizeRoll[1] * DECK_SIZE),
      duels,
      speedA,
      speedB
    };
  }
  function canonicalResult(result) {
    return JSON.stringify([result.scoreA, result.scoreB, result.winner, result.prizeIndex]);
  }
  async function sha256(value) {
    if (!globalThis.crypto?.subtle) {
      throw new Error("Secure SHA-256 is unavailable on this device. Update the app or use a supported Android WebView.");
    }
    const bytes = new TextEncoder().encode(value);
    const digest = await globalThis.crypto.subtle.digest("SHA-256", bytes);
    return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
  }

  // src/ports.js
  var TCG_SERVICE_UUID = "0000fee1-0000-1000-8000-00805f9b34fb";
  var TCG_CHAR_UUID = "0000fee2-0000-1000-8000-00805f9b34fb";
  var STORAGE_KEY = "tcg-vault-state";
  var Peripheral = registerPlugin("TcgPeripheral");
  function wireUpPorts(app) {
    let bleInitialized = false;
    let isScanning = false;
    let scanTimeout = null;
    let connectedDeviceId = null;
    let connectedDeviceName = "";
    let peripheralDeviceId = null;
    let peripheralDeviceName = "";
    const deviceNames = /* @__PURE__ */ new Map();
    let battleWriteSequence = 0;
    let payloadSendQueue = Promise.resolve();
    const sendScanStatus = (status) => {
      app.ports.scanUpdated.send({ status });
    };
    app.ports.saveState.subscribe((state) => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      } catch (error) {
        console.error("Could not save collection state:", error);
      }
    });
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      app.ports.stateLoaded.send(raw ? JSON.parse(raw) : {});
    } catch (error) {
      console.error("Could not load collection state:", error);
      app.ports.stateLoaded.send({});
    }
    const initializeBle = async () => {
      if (!bleInitialized) {
        await BleClient.initialize({ androidNeverForLocation: true });
        bleInitialized = true;
      }
    };
    const parseIncomingPacket = (value, source) => {
      try {
        const bytes = new Uint8Array(value.buffer, value.byteOffset, value.byteLength);
        app.ports.dataReceived.send(JSON.parse(new TextDecoder().decode(bytes)));
      } catch (error) {
        console.error(`Received invalid Bluetooth data from ${source}:`, error);
        app.ports.dataReceived.send({ invalidPayload: true });
      }
    };
    const advertisedPlayerName = (result) => {
      const serviceData = Object.entries(result.serviceData ?? {}).find(
        ([uuid]) => uuid.toLowerCase() === TCG_SERVICE_UUID
      )?.[1];
      if (serviceData) {
        const name = new TextDecoder().decode(serviceData).trim();
        if (name) {
          return name;
        }
      }
      return result.localName || result.device.name || "Nearby player";
    };
    const notifyCombinedConnection = (deviceId, name, status) => {
      const connected = connectedDeviceId === deviceId || peripheralDeviceId === deviceId;
      const disconnectedStatus = status && status !== "Disconnected" && status !== "Connected via Bluetooth host" ? status : "Disconnected";
      app.ports.connectionUpdated.send({
        deviceId,
        name: name || connectedDeviceName || peripheralDeviceName || "Nearby player",
        connected,
        status: connected ? status : disconnectedStatus
      });
    };
    const sendPayloadToPeer = async (deviceId, payload) => {
      if (!deviceId) {
        throw new Error("No expected Bluetooth player was specified.");
      }
      const bytes = new TextEncoder().encode(JSON.stringify(payload));
      if (bytes.byteLength > 512) {
        throw new Error(`Packet is ${bytes.byteLength} bytes; the Bluetooth limit is 512 bytes.`);
      }
      if (connectedDeviceId === deviceId) {
        const packetBuffer = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
        await BleClient.write(
          deviceId,
          TCG_SERVICE_UUID,
          TCG_CHAR_UUID,
          new DataView(packetBuffer)
        );
        return;
      }
      if (Capacitor.getPlatform() === "android" && peripheralDeviceId === deviceId) {
        await Peripheral.notifyPeer({ value: new TextDecoder().decode(bytes) });
        return;
      }
      throw new Error("The expected player is no longer connected.");
    };
    const queuePayloadToPeer = (deviceId, payload) => {
      const delivery = payloadSendQueue.then(() => sendPayloadToPeer(deviceId, payload));
      payloadSendQueue = delivery.catch(() => {
      });
      return delivery;
    };
    if (Capacitor.getPlatform() === "android") {
      Peripheral.addListener("cardReceived", ({ value }) => {
        try {
          app.ports.dataReceived.send(JSON.parse(value));
        } catch (error) {
          console.error("Received invalid card data:", error);
          app.ports.dataReceived.send({ invalidPayload: true });
        }
      }).catch((error) => {
        console.error("Could not listen for Bluetooth card transfers:", error);
      });
      Peripheral.addListener("peerConnectionUpdated", ({ deviceId, name, connected, status }) => {
        const peerName = deviceNames.get(deviceId) || name || "Nearby player";
        if (connected) {
          peripheralDeviceId = deviceId;
          peripheralDeviceName = peerName;
          deviceNames.set(deviceId, peripheralDeviceName);
        } else if (peripheralDeviceId === deviceId) {
          peripheralDeviceId = null;
          peripheralDeviceName = "";
        }
        notifyCombinedConnection(deviceId, peerName, status);
      }).catch((error) => {
        console.error("Could not listen for Bluetooth peer connection changes:", error);
      });
    }
    app.ports.startAdvertising.subscribe(async (name) => {
      const advertisingName = typeof name === "string" ? name.trim() : "";
      const nameByteLength = new TextEncoder().encode(advertisingName).byteLength;
      if (!advertisingName || nameByteLength > 12) {
        app.ports.advertisingUpdated.send({
          status: "Name must be 1\u201312 bytes."
        });
        return;
      }
      if (Capacitor.getPlatform() !== "android") {
        app.ports.advertisingUpdated.send({ status: "Android required" });
        return;
      }
      try {
        const result = await Peripheral.startAdvertising({ name: advertisingName });
        app.ports.advertisingUpdated.send({ status: result.status || "Advertising" });
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        console.error("Bluetooth advertising failed:", error);
        app.ports.advertisingUpdated.send({ status: `Broadcast unavailable: ${message}` });
      }
    });
    app.ports.scanDevices.subscribe(async () => {
      if (isScanning) {
        return;
      }
      try {
        if (Capacitor.getPlatform() === "web") {
          sendScanStatus("Bluetooth scanning requires the native app.");
          return;
        }
        isScanning = true;
        await initializeBle();
        await BleClient.stopLEScan().catch((error) => {
          console.warn("Could not clear a previous Bluetooth scan:", error);
        });
        await BleClient.requestLEScan({ services: [TCG_SERVICE_UUID] }, (result) => {
          const name = advertisedPlayerName(result);
          app.ports.deviceFound.send({
            id: result.device.deviceId,
            name
          });
          deviceNames.set(result.device.deviceId, name);
        });
        if (scanTimeout) {
          clearTimeout(scanTimeout);
        }
        scanTimeout = setTimeout(async () => {
          try {
            await BleClient.stopLEScan();
            sendScanStatus("Search complete");
          } catch (error) {
            console.error("Could not stop Bluetooth scan:", error);
            sendScanStatus("Bluetooth scan did not stop cleanly.");
          } finally {
            isScanning = false;
            scanTimeout = null;
          }
        }, 12e3);
      } catch (error) {
        console.error("Bluetooth scan failed:", error);
        isScanning = false;
        sendScanStatus(`Bluetooth scan unavailable: ${error instanceof Error ? error.message : String(error)}`);
      }
    });
    app.ports.connectDevice.subscribe(async (deviceId) => {
      try {
        await initializeBle();
        if (isScanning) {
          if (scanTimeout) {
            clearTimeout(scanTimeout);
            scanTimeout = null;
          }
          try {
            await BleClient.stopLEScan();
          } catch (error) {
            console.warn("Could not stop scanning before connecting:", error);
          }
          isScanning = false;
          sendScanStatus("Search complete");
        }
        if (connectedDeviceId && connectedDeviceId !== deviceId) {
          await BleClient.disconnect(connectedDeviceId).catch((error) => {
            console.warn("Could not close the previous Bluetooth connection:", error);
          });
        }
        await BleClient.connect(deviceId, () => {
          if (connectedDeviceId === deviceId) {
            connectedDeviceId = null;
            notifyCombinedConnection(deviceId, connectedDeviceName, "Connected via Bluetooth host");
          }
        });
        connectedDeviceId = deviceId;
        connectedDeviceName = deviceNames.get(deviceId) || "Nearby player";
        await BleClient.discoverServices(deviceId);
        try {
          await BleClient.startNotifications(deviceId, TCG_SERVICE_UUID, TCG_CHAR_UUID, (value) => {
            parseIncomingPacket(value, connectedDeviceName || "nearby player");
          });
        } catch (error) {
          throw new Error(`Could not enable battle and trade replies: ${error instanceof Error ? error.message : String(error)}`);
        }
        try {
          const mtu = await BleClient.getMtu(deviceId);
          console.info(`Bluetooth link ready (MTU ${mtu}).`);
        } catch (error) {
          console.warn("Bluetooth MTU could not be read; continuing with the negotiated link:", error);
        }
        app.ports.connectionUpdated.send({
          deviceId,
          name: connectedDeviceName,
          connected: true,
          status: "Connected"
        });
      } catch (error) {
        console.error("Bluetooth connection failed:", error);
        if (connectedDeviceId === deviceId) {
          connectedDeviceId = null;
          await BleClient.disconnect(deviceId).catch((disconnectError) => {
            console.warn("Could not close the failed Bluetooth connection:", disconnectError);
          });
        }
        app.ports.connectionUpdated.send({
          deviceId,
          name: "Nearby player",
          connected: false,
          status: `Connection failed: ${error instanceof Error ? error.message : String(error)}`
        });
      }
    });
    app.ports.disconnectDevice.subscribe(async (deviceId) => {
      const name = deviceNames.get(deviceId) || connectedDeviceName || peripheralDeviceName || "Nearby player";
      const disconnectErrors = [];
      const wasCentralPeer = connectedDeviceId === deviceId;
      const wasPeripheralPeer = peripheralDeviceId === deviceId;
      if (!wasCentralPeer && !wasPeripheralPeer) {
        app.ports.connectionUpdated.send({
          deviceId,
          name,
          connected: false,
          status: "The Bluetooth connection is no longer active."
        });
        return;
      }
      if (wasCentralPeer) {
        try {
          await BleClient.disconnect(deviceId);
          if (connectedDeviceId === deviceId) {
            connectedDeviceId = null;
            connectedDeviceName = "";
            notifyCombinedConnection(deviceId, name, "Disconnected");
          }
        } catch (error) {
          console.error("Could not disconnect from the Bluetooth player:", error);
          disconnectErrors.push(error);
        }
      }
      if (wasPeripheralPeer) {
        try {
          await Peripheral.disconnectPeer({ deviceId });
        } catch (error) {
          console.error("Could not disconnect the Bluetooth player from this device:", error);
          disconnectErrors.push(error);
        }
      }
      if (disconnectErrors.length > 0) {
        const connected = connectedDeviceId === deviceId || peripheralDeviceId === deviceId;
        const details = disconnectErrors.map((error) => error instanceof Error ? error.message : String(error)).join("; ");
        app.ports.connectionUpdated.send({
          deviceId,
          name,
          connected,
          status: `Disconnect failed: ${details}`
        });
      }
    });
    app.ports.sendTradeData.subscribe(async ({ peerId, id, packet }) => {
      if (!peerId) {
        app.ports.tradeUpdated.send({
          id,
          success: false,
          status: "Trade failed: no player is connected. Your card is safe."
        });
        return;
      }
      try {
        await queuePayloadToPeer(peerId, packet);
        const message = packet.t === "trade" ? `Trade message for ${packet.c.name} sent.` : packet.t === "tradeOffer" ? "Card exchange offer sent." : packet.t === "tradeCounter" ? "Return card offer sent." : packet.t === "tradeCommit" ? "Exchange confirmation sent." : packet.t === "tradeCancel" ? "Exchange cancellation sent." : "Trade message sent.";
        app.ports.tradeUpdated.send({
          id,
          success: true,
          status: message
        });
      } catch (error) {
        console.error("Card transfer failed:", error);
        app.ports.tradeUpdated.send({
          id,
          success: false,
          status: `Trade failed: ${error instanceof Error ? error.message : String(error)}. Your card is safe.`
        });
      }
    });
    app.ports.sendBattleData.subscribe(({ peerId, packet }) => {
      const requestId = ++battleWriteSequence;
      queuePayloadToPeer(peerId, packet).then(
        () => app.ports.battleWriteUpdated.send({ requestId, success: true, status: "Bluetooth message sent." }),
        (error) => {
          console.error("Battle Bluetooth write failed:", error);
          app.ports.battleWriteUpdated.send({
            requestId,
            success: false,
            status: `Bluetooth message could not be sent: ${error instanceof Error ? error.message : String(error)}`
          });
        }
      );
    });
    app.ports.prepareBattle.subscribe(async ({ order, version }) => {
      try {
        if (!globalThis.crypto?.getRandomValues || !globalThis.crypto?.subtle) {
          throw new Error("Secure randomness or SHA-256 is unavailable on this device.");
        }
        const entropy = globalThis.crypto.getRandomValues(new Uint8Array(20));
        const seed = Array.from(entropy.slice(0, 4), (byte) => byte.toString(16).padStart(2, "0")).join("");
        const nonce = Array.from(entropy.slice(4), (byte) => byte.toString(16).padStart(2, "0")).join("");
        const commit = await sha256(JSON.stringify({ v: version, s: seed, n: nonce, o: order }));
        app.ports.battlePrepared.send({ seed, nonce, commit });
      } catch (error) {
        console.error("Could not prepare battle commitment:", error);
        app.ports.battlePrepared.send({
          error: error instanceof Error ? error.message : String(error)
        });
      }
    });
    app.ports.verifyBattleReveal.subscribe(async ({ version, seed, nonce, order, commit, deckIds }) => {
      try {
        if (version !== RULE_VERSION) {
          throw new Error("The opponent uses a different battle rule version.");
        }
        if (!/^[0-9a-f]{8}$/i.test(seed) || !/^[0-9a-f]{32}$/i.test(nonce) || !Array.isArray(order) || order.length !== 6 || new Set(order).size !== 6 || !Array.isArray(deckIds) || order.some((cardId) => !deckIds.includes(cardId))) {
          throw new Error("The opponent revealed an invalid card order.");
        }
        const expected = await sha256(JSON.stringify({ v: version, s: seed, n: nonce, o: order }));
        app.ports.battleRevealChecked.send({
          valid: expected === commit,
          seed,
          nonce,
          order,
          error: expected === commit ? "" : "The opponent\u2019s reveal does not match their commitment."
        });
      } catch (error) {
        console.error("Could not verify battle reveal:", error);
        app.ports.battleRevealChecked.send({
          valid: false,
          error: error instanceof Error ? error.message : String(error)
        });
      }
    });
    app.ports.resolveBattle.subscribe(async ({ seedA, seedB, deckA, deckB }) => {
      try {
        const combinedSeed = (Number.parseInt(seedA, 16) ^ Number.parseInt(seedB, 16)) >>> 0;
        const result = resolveBattle(combinedSeed, deckA, deckB);
        const hash = await sha256(canonicalResult(result));
        await new Promise((resolve) => setTimeout(resolve, 1100));
        app.ports.battleResolved.send({ ...result, hash });
      } catch (error) {
        console.error("Could not resolve battle:", error);
        app.ports.battleResolved.send({
          error: error instanceof Error ? error.message : String(error)
        });
      }
    });
  }
  window.wireUpPorts = wireUpPorts;
})();
/*! Bundled license information:

@capacitor/core/dist/index.js:
  (*! Capacitor: https://capacitorjs.com/ - MIT License *)
*/
