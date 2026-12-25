const DEFAULTS = {
    apiKey: "put-api-key-here",
    apiUrl: "http://127.0.0.1:8000",
    showScenes: true,
    showDevices: true,
    showSensors: true
};

const SectionTitle = (text) =>
    Text(
        {
            paragraph: true,
            bold: true,
            style: {
                margin: "24px 16px 4px 16px",
                fontSize: "20px",
                fontWeight: "bold",
                color: "#000000",
            },
        },
        [text]
    );

const SectionDescription = (text) =>
    Text(
        {
            paragraph: true,
            style: {
                margin: "0 16px 12px 16px",
                fontSize: "13px",
                fontWeight: "normal",
                color: "#9e9e9e",
            },
        },
        [text]
    );

const Group = (children) =>
    View(
        {
            style: {
                padding: "0 16px",
            },
        },
        children
    );

AppSettingsPage({
    state: {
        ...DEFAULTS,
    },

    build(props) {
        this.loadState(props);

        const storedResult = props.settingsStorage.getItem("apiVersionResult");

        let versionResult = null;

        if (storedResult) {
            try {
                versionResult = JSON.parse(storedResult);
            } catch (error) {
                console.log("Invalid API version result:", error);
            }
        }

        return View({}, [
            Text(
                {
                    paragraph: true,
                    bold: true,
                    style: {
                        margin: "16px 16px 4px 16px",
                        fontSize: "28px",
                        fontWeight: "bold"
                    },
                },
                ["SceneTap"]
            ),

            SectionDescription("Customize your watch experience"),

            SectionTitle("Connection"),
            SectionDescription("Configure your SceneTap API server connection."),

            Section({}, [
                Group([
                    TextInput({
                        label: "API Key",
                        labelStyle: { paddingLeft: "4px" },
                        value: this.state.apiKey,
                        placeholder: DEFAULTS.apiKey,
                        onChange: (v) => {
                            this.state.apiKey = v;
                        },
                    }),

                    TextInput({
                        label: "API URL",
                        labelStyle: { paddingLeft: "4px" },
                        value: this.state.apiUrl,
                        placeholder: DEFAULTS.apiUrl,
                        onChange: (v) => {
                            this.state.apiUrl = v;
                        },
                    }),

                    Button({
                        label: "Check API Version",
                        style: {
                            display: "block",
                            margin: "12px 0",
                        },
                        onClick: () => {
                            props.settingsStorage.setItem(
                                "checkApiVersion",
                                String(Date.now())
                            );
                        },
                    }),

                    Text({
                        paragraph: true,
                        style: {
                            fontSize: "12px",
                            color: "#9e9e9e",
                            margin: "0 0 8px 0",
                        },
                    }, [
                        "Uses the saved connection settings."
                    ]),

                    ...(versionResult ? [
                        this.versionInfo(versionResult)
                    ] : []),
                ]),
            ]),

            SectionTitle("Watch Menu"),
            SectionDescription("Choose which features appear in your watch menu."),

            Section({}, [
                Group([
                    Toggle({
                        label: "Show Scenes",
                        labelStyle: { paddingLeft: "4px" },
                        value: this.state.showScenes,
                        onChange: (v) => {
                            this.state.showScenes = v;
                        },
                    }),

                    Toggle({
                        label: "Show Devices",
                        labelStyle: { paddingLeft: "4px" },
                        value: this.state.showDevices,
                        onChange: (v) => {
                            this.state.showDevices = v;
                        },
                    }),

                    Toggle({
                        label: "Show Sensors",
                        labelStyle: { paddingLeft: "4px" },
                        value: this.state.showSensors,
                        onChange: (v) => {
                            this.state.showSensors = v;
                        },
                    }),
                ]),
            ]),

            Button({
                label: "Save Settings",
                color: "primary",
                style: {
                    display: "block",
                    margin: "20px 16px 32px 16px",
                    width: "auto",
                    fontSize: "17px"
                },
                onClick: () => this.saveSettings(props),
            }),
        ]);
    },

    versionInfo(result) {
        let message;
        let color;

        switch (result.status) {
            case "up_to_date":
                message = "Your API is up to date.";
                color = "#4CAF50";
                break;

            case "different":
                message = "API versions differ.";
                color = "#FF9800";
                break;

            case "unknown":
                message = "Unable to determine API version.";
                color = "#FF9800";
                break;

            case "error":
                message = "API version check failed.";
                color = "#F44336";
                break;

            default:
                return View({}, []);
        }

        return View({}, [
            Text({
                paragraph: true,
                bold: true,
                style: {
                    color: color,
                    fontSize: "15px",
                    margin: "8px 0",
                },
            }, [message]),

            Text({
                paragraph: true,
                style: {
                    fontSize: "13px",
                    color: "#9e9e9e",
                },
            }, [
                `Installed: ${result.installed || "Unknown"}`
            ]),

            Text({
                paragraph: true,
                style: {
                    fontSize: "13px",
                    color: "#9e9e9e",
                },
            }, [
                `Latest: ${result.latest || "Unknown"}`
            ]),
        ]);
    },

    loadState(props) {
        const storage = props.settingsStorage;

        const storedApiKey = storage.getItem("apiKey");
        const storedApiUrl = storage.getItem("apiUrl");

        this.state.apiKey = storedApiKey || DEFAULTS.apiKey;
        this.state.apiUrl = storedApiUrl || DEFAULTS.apiUrl;

        // Save default values if they are missing.
        if (!storedApiKey) {
            storage.setItem("apiKey", DEFAULTS.apiKey);
        }

        if (!storedApiUrl) {
            storage.setItem("apiUrl", DEFAULTS.apiUrl);
        }

        const storedShowScenes = storage.getItem("showScenes");

        this.state.showScenes =
            storedShowScenes === null
                ? DEFAULTS.showScenes
                : storedShowScenes === "true";

        const storedShowDevices = storage.getItem("showDevices");

        this.state.showDevices =
            storedShowDevices === null
                ? DEFAULTS.showDevices
                : storedShowDevices === "true";

        const storedShowSensors = storage.getItem("showSensors");

        this.state.showSensors =
            storedShowSensors === null
                ? DEFAULTS.showSensors
                : storedShowSensors === "true";
    },

    saveSettings(props) {
        const storage = props.settingsStorage;

        const {
            apiKey,
            apiUrl,
            showScenes,
            showDevices,
            showSensors,
        } = this.state;

        if (!apiKey.trim() || !apiUrl.trim()) {
            return;
        }

        const newApiKey = apiKey.trim();
        const newApiUrl = apiUrl.trim();

        const oldApiKey = storage.getItem("apiKey");
        const oldApiUrl = storage.getItem("apiUrl");

        // Clear the previous version result if the connection changed.
        if (
            oldApiKey !== newApiKey ||
            oldApiUrl !== newApiUrl
        ) {
            storage.setItem("apiVersionResult", "");
        }

        storage.setItem("apiKey", newApiKey);
        storage.setItem("apiUrl", newApiUrl);
        storage.setItem("showScenes", String(showScenes));
        storage.setItem("showDevices", String(showDevices));
        storage.setItem("showSensors", String(showSensors));
    },
})