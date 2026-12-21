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

        return View({}, [
            Text(
                {
                    paragraph: true,
                    bold: true,
                    style: { margin: "16px 16px 4px 16px", fontSize: "28px", fontWeight: "bold" },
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
                        onChange: (v) => { this.state.apiKey = v; },
                    }),
                    TextInput({
                        label: "API URL",
                        labelStyle: { paddingLeft: "4px" },
                        value: this.state.apiUrl,
                        placeholder: DEFAULTS.apiUrl,
                        onChange: (v) => { this.state.apiUrl = v; },
                    }),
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
                        onChange: (v) => { this.state.showScenes = v; },
                    }),
                    Toggle({
                        label: "Show Devices",
                        labelStyle: { paddingLeft: "4px" },
                        value: this.state.showDevices,
                        onChange: (v) => { this.state.showDevices = v; },
                    }),
                    Toggle({
                        label: "Show Sensors",
                        labelStyle: { paddingLeft: "4px" },
                        value: this.state.showSensors,
                        onChange: (v) => { this.state.showSensors = v; },
                    }),
                ]),
            ]),

            Button({
                label: "Save Settings",
                color: "primary",
                style: { display: "block", margin: "20px 16px 32px 16px", width: "auto", fontSize: "17px" },
                onClick: () => this.saveSettings(props),
            }),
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