import { px, log as Logger } from "@zos/utils";
import { configurePage } from "../modules/ui-helpers";
import PageLayout from "../modules/page-layout";
import { BasePage } from "@zeppos/zml/base-page";
import { vibrateError } from "../modules/feedback";

const logger = Logger.getLogger("scenes");

const menuButtonColor = 0x45643B;
const menuButtonPressColor = 0x374F2F;

Page(
  BasePage({
    state: {
      scenes: [],
      layout: null,
      message: null,
    },

    onInit() {
      configurePage();
    },

    build() {
      this.loadScenes();
    },

    onPause() {},

    onResume() {
      this.clearPage();
      this.loadScenes();
    },

    clearPage() {
      if (this.state.layout) {
        this.state.layout.clear();
        this.state.layout = null;
      }
    },

    loadScenes() {
      const requestId = (this._scenesRequestId || 0) + 1;
      this._scenesRequestId = requestId;

      this.state.message = "Loading scenes...";
      this.renderScenes();

      this.request({
        method: "GET_SCENES",
      })
        .then((response) => {
          if (requestId !== this._scenesRequestId) return;

          const { result = {} } = response;

          if (result.error) {
            throw new Error(result.error);
          }

          const scenes = result.data?.items;

          if (!Array.isArray(scenes)) {
            throw new Error("Invalid scenes response");
          }

          this.state.scenes = scenes;
          this.state.message = null;
          this.renderScenes();
        })
        .catch((error) => {
          if (requestId !== this._scenesRequestId) return;

          logger.log(`GET_SCENES error: ${String(error)}`);

          vibrateError();

          this.state.scenes = [];
          this.state.message = "Failed to load scenes";
          this.renderScenes();
        });
    },

    renderScenes() {
      this.clearPage();

      const layout = new PageLayout({
        scrollable: true,
        margin: px(72),
        top: px(40),
        gap: px(25),
      });

      this.state.layout = layout;

      layout.addText("Scenes", {
        height: px(50),
        fontSize: px(40),
      });

      if (this.state.message) {
        layout.addText(this.state.message, {
          height: px(50),
          fontSize: px(24),
        });

        return;
      }

      if (this.state.scenes.length === 0) {
        layout.addText("No scenes found", {
          height: px(50),
          fontSize: px(24),
        });

        return;
      }

      for (const scene of this.state.scenes) {
        layout.addButton(
          scene.name,
          () => this.runScene(scene),
          {
            normalColor: menuButtonColor,
            pressColor: menuButtonPressColor,
          }
        );
      }

      // Preserve the original bottom spacing.
      layout.addScrollSpacer(px(100));
    },

    runScene(scene) {
      logger.log(`Running scene: ${scene.name}`);

      this.request({
        method: "RUN_SCENE",
        params: {
          scene_id: scene.scene_id,
        },
      })
        .then((response) => {
          const { result = {} } = response;

          if (result.error || result.status >= 400) {
            throw new Error(
              result.error || `HTTP ${result.status}`
            );
          }

          logger.log(
            `Scene command response: ${JSON.stringify(result)}`
          );
        })
        .catch((error) => {
          logger.log(`RUN_SCENE error: ${String(error)}`);
        });
    },

    onDestroy() {
      this._scenesRequestId = (this._scenesRequestId || 0) + 1;
      this.clearPage();
    },
  })
);