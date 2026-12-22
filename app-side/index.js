
import { BaseSideService } from "@zeppos/zml/base-side";

const MAX_GET_ATTEMPTS = 3;
const RETRY_DELAY = 700;
const VERCEL_API_URL = "https://scenetap-api.vercel.app/";

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function requestApi(path, method = "GET", body = undefined) {
  const API_KEY = settings.settingsStorage.getItem("apiKey");
  const API_URL = settings.settingsStorage.getItem("apiUrl");
  const canRetry = method === "GET";

  for (let attempt = 1; ; attempt++) {
    try {
      const response = await fetch({
        url: `${API_URL}${path}`,
        method,
        headers: {
          "Content-Type": "application/json",
          "X-API-Key": API_KEY,
        },
        ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
      });

      const resBody =
        typeof response.body === "string"
          ? JSON.parse(response.body)
          : response.body;

      return {
        status: response.status,
        data: resBody,
      };
    } catch (error) {
      if (!canRetry || attempt >= MAX_GET_ATTEMPTS) {
        throw error;
      }

      console.log(
        `GET request failed (attempt ${attempt}/${MAX_GET_ATTEMPTS}):`,
        String(error)
      );

      await delay(RETRY_DELAY);
    }
  }
}

async function fetchData(res, path, method = "GET", body = undefined) {
  try {
    const result = await requestApi(path, method, body);
    res(null, { result });
  } catch (error) {
    console.log("API request error:", error);

    res(null, {
      result: {
        error: String(error),
      },
    });
  }
}

async function checkApiVersion() {
  const storage = settings.settingsStorage;

  try {
    const installed = await requestApi("/");

    const response = await fetch({
      url: VERCEL_API_URL,
      method: "GET",
    });

    const latest =
      typeof response.body === "string"
        ? JSON.parse(response.body)
        : response.body;

    const result = {
      installed: installed.data?.api_version ?? null,
      installedDate: installed.data?.release_date ?? null,
      latest: latest?.api_version ?? null,
      latestDate: latest?.release_date ?? null,
      status: "unknown",
    };

    if (result.installed && result.latest) {
      result.status =
        result.installed === result.latest
          ? "up_to_date"
          : "different";
    }

    storage.setItem(
      "apiVersionResult",
      JSON.stringify(result)
    );

  } catch (error) {
    console.log("API version check error:", error);

    storage.setItem(
      "apiVersionResult",
      JSON.stringify({
        status: "error",
        error: String(error),
      })
    );
  }
}

AppSideService(
  BaseSideService({
    onInit() {
      settings.settingsStorage.addListener(
        "change",
        ({ key, newValue }) => {
          if (key === "checkApiVersion" && newValue) {
            checkApiVersion();
          }
        }
      );
    },

    onRequest(req, res) {
      console.log("=====>", req.method);

      if (req.method === "GET_SETTINGS") {
        const storage = settings.settingsStorage;

        res(null, {
          result: {
            showDevices: storage.getItem("showDevices") !== "false",
            showScenes: storage.getItem("showScenes") !== "false",
            showSensors: storage.getItem("showSensors") !== "false",
          },
        });

        return;
      }

      if (req.method === "START_QR_LOGIN") {
        fetchData(res, "/login/qr", "POST");
        return;
      }

      if (req.method === "GET_LOGIN_STATUS") {
        fetchData(res, "/login/status");
        return;
      }

      if (req.method === "GET_DATA" || req.method === "GET_DEVICES") {
        fetchData(res, "/devices");
        return;
      }

      if (req.method === "GET_SCENES") {
        fetchData(res, "/scenes");
        return;
      }

      if (req.method === "GET_SENSORS") {
        fetchData(res, "/sensors");
        return;
      }

      if (req.method === "RUN_SCENE") {
        const sceneId = req.params?.scene_id;

        if (sceneId == null || sceneId === "") {
          res(null, {
            result: { error: "Missing scene_id" },
          });
          return;
        }

        fetchData(
          res,
          `/scenes/${encodeURIComponent(sceneId)}/run`,
          "POST"
        );
        return;
      }

      if (req.method === "SET_DEVICE_STATE") {
        const did = req.params?.did;
        const state = req.params?.state;

        if (did == null || typeof state !== "boolean") {
          res(null, {
            result: {
              error: "Missing did or invalid state",
            },
          });
          return;
        }

        fetchData(
          res,
          `/devices/${encodeURIComponent(did)}/state`,
          "POST",
          { state }
        );
        return;
      }

      res(null, {
        result: {
          error: `Unknown method: ${req.method}`,
        },
      });
    },

    onRun() { },

    onDestroy() { },
  })
);