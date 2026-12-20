import { px } from "@zos/utils";
import { configurePage } from "../modules/ui-helpers";
import { push } from "@zos/router";
import { BasePage } from "@zeppos/zml/base-page";
import PageLayout from "../modules/page-layout";

Page(
  BasePage({
    state: {
      layout: null,
    },

    onInit() {
      configurePage(10000);
    },

    build() {
      if (this.state.layout) {
        this.state.layout.clear();
      }

      const layout = new PageLayout({
        scrollable: true,
        margin: px(72),
        top: px(40),
        gap: px(25),
      });

      this.state.layout = layout;

      layout.addText("Scene Tap", {
        height: px(50),
        fontSize: px(40),
      });

      // Preserve the original spacing before the first button.
      layout.addSpacer(px(6));

      this.request({
        method: "GET_SETTINGS",
      })
        .then((response) => {
          this.buildMenu(layout, response.result || {});
        })
        .catch((error) => {
          console.log("Failed to load settings:", String(error));
          this.buildMenu(layout);
        });
    },

    buildMenu(layout, settings = {}) {
      const {
        showScenes = true,
        showDevices = true,
        showSensors = true,
      } = settings;

      layout.addButton("Check login", () => {
        push({ url: "page/login" });
      });

      if (showScenes) {
        layout.addButton("Scenes", () => {
          push({ url: "page/scenes" });
        });
      }

      if (showDevices) {
        layout.addButton("Devices", () => {
          push({ url: "page/devices" });
        });
      }

      if (showSensors) {
        layout.addButton("Sensors", () => {
          push({ url: "page/sensors" });
        });
      }

      layout.addButton("About", () => {
        push({ url: "page/about" });
      });
    },

    onDestroy() {
      if (this.state.layout) {
        this.state.layout.clear();
        this.state.layout = null;
      }
    },
  })
);