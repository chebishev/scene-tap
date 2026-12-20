const DEFAULTS = {
    apiKey: "put-api-key-here",
    apiUrl: "http://127.0.0.1:8000",
    showScenes: true,
    showDevices: true,
    showSensors: true
};

const styles = {
    sectionTitle: {
        fontSize: "1.15rem",
        fontWeight: "bold",
        margin: "1em 1em 0.2em 1em",
    },

    sectionDescription: {
        fontSize: "0.85rem",
        color: "#999999",
        margin: "0 1.4em 0.8em 1.4em",
    },
};

AppSettingsPage({
    state: {
        ...DEFAULTS,
    },


    build(props) {
        this.loadState(props);

        return View(
            {},
            [
                Text(
                    {
                        style: {
                            margin: "1em 1em 0.5em 1em",
                            fontSize: "1.4rem",
                            fontWeight: "bold",
                        },
                    },
                    ["SceneTap Settings"]
                ),

                Section(
                    {
                        title: "Connection",
                        description: "Configure your SceneTap API server connection.",
                    },
                    [
                        TextInput({
                            label: "API Key",
                            value: this.state.apiKey,
                            placeholder: DEFAULTS.apiKey,
                            onChange: (value) => {
                                this.state.apiKey = value;
                            },
                        }),

                        TextInput({
                            label: "API URL",
                            value: this.state.apiUrl,
                            placeholder: DEFAULTS.apiUrl,
                            onChange: (value) => {
                                this.state.apiUrl = value;
                            },
                        }),
                    ]
                ),

                Section(
                    {
                        title: "Watch Menu",
                        description: "Choose which features appear in your watch menu.",
                    },
                    [
                        Toggle({
                            label: "Show Scenes",
                            value: this.state.showScenes,
                            onChange: (value) => {
                                this.state.showScenes = value;
                            },
                        }),

                        Toggle({
                            label: "Show Devices",
                            value: this.state.showDevices,
                            onChange: (value) => {
                                this.state.showDevices = value;
                            },
                        }),

                        Toggle({
                            label: "Show Sensors",
                            value: this.state.showSensors,
                            onChange: (value) => {
                                this.state.showSensors = value;
                            },
                        }),
                    ]
                ),

                Button({
                    label: "Save Settings",
                    color: "primary",
                    style: {
                        display: "block",
                        margin: "1em",
                        width: "auto",
                        fontSize: "1.2rem",
                    },
                    onClick: () => {
                        this.saveSettings(props);
                    },
                }),
            ]
        );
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
        const {
            apiKey,
            apiUrl,
            showScenes,
            showDevices,
            showSensors,
        } = this.state;

        if (
            !apiKey.trim() ||
            !apiUrl.trim()
        ) {
            return;
        }

        props.settingsStorage.setItem("apiKey", apiKey.trim());
        props.settingsStorage.setItem("apiUrl", apiUrl.trim());
        props.settingsStorage.setItem("showScenes", String(showScenes));
        props.settingsStorage.setItem("showDevices", String(showDevices));
        props.settingsStorage.setItem("showSensors", String(showSensors));
    },
})