const DEFAULTS = {
    apiKey: "put-api-key-here",
    apiUrl: "http://127.0.0.1:8000",
    showScenes: true,
    showDevices: true,
    showSensors: true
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
                    {},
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
    },

    saveSettings(props) {
        const {
            apiKey,
            apiUrl,
        } = this.state;

        if (
            !apiKey.trim() ||
            !apiUrl.trim()
        ) {
            return;
        }

        props.settingsStorage.setItem("apiKey", apiKey.trim());
        props.settingsStorage.setItem("apiUrl", apiUrl.trim());
    },
})