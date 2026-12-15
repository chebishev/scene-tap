import {
  widget,
  align,
  text_style,
  prop,
} from "@zos/ui";
import { px, log as Logger } from "@zos/utils";
import { configurePage, isSquareScreen } from "../modules/ui-helpers";
import PageLayout from "../modules/page-layout";
import { BasePage } from "@zeppos/zml/base-page";
import { vibrateError } from "../modules/feedback";

const logger = Logger.getLogger("devices");

const ROW_HEIGHT = px(88);
const SWITCH_WIDTH = px(96);
const SWITCH_HEIGHT = px(64);
const ROW_GAP = px(12);
const SWITCH_VISUAL_OFFSET = isSquareScreen ? 0 : px(12);

Page(
  BasePage({
    state: {
      devices: [],
      layout: null,
      message: null,
    },

    onInit() {
      configurePage();
    },

    build() {
      this.loadDevices();
    },

    onResume() {
      this.clearPage();
      this.loadDevices();
    },

    clearPage() {
      if (this.state.layout) {
        this.state.layout.clear();
        this.state.layout = null;
      }
    },

    loadDevices() {
      const requestId = (this._devicesRequestId || 0) + 1;
      this._devicesRequestId = requestId;

      this.state.message = "Loading devices...";
      this.state.devices = [];
      this.renderDevices();

      this.request({
        method: "GET_DEVICES",
      })
        .then((response) => {
          if (requestId !== this._devicesRequestId) return;

          const { result = {} } = response;

          if (result.error) {
            throw new Error(result.error);
          }

          const devices = result.data?.items;

          if (!Array.isArray(devices)) {
            throw new Error("Invalid devices response");
          }

          this.state.devices = devices;
          this.state.message = null;
          this.renderDevices();
        })
        .catch((error) => {
          if (requestId !== this._devicesRequestId) return;

          logger.log(`GET_DEVICES error: ${String(error)}`);
          vibrateError();

          this.state.devices = [];
          this.state.message = "Failed to load devices";
          this.renderDevices();
        });
    },

    renderDevices() {
      this.clearPage();

      const layout = new PageLayout({
        scrollable: true,
        margin: px(72),
        top: px(40),
        gap: px(25),
      });

      this.state.layout = layout;

      layout.addText("Devices", {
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

      if (this.state.devices.length === 0) {
        layout.addText("No devices found", {
          height: px(50),
          fontSize: px(24),
        });
        return;
      }

      for (const device of this.state.devices) {
        this.createDeviceRow(layout, device);
      }

      layout.addScrollSpacer(px(100));
    },

    createDeviceRow(layout, device) {
      const rowX = layout.margin;
      const rowY = layout.getPosition();

      const switchX =
        rowX + layout.contentWidth - SWITCH_WIDTH;

      const textWidth =
        switchX - rowX - ROW_GAP;

      layout.addWidget(widget.TEXT, {
        x: rowX,
        y: rowY,
        w: textWidth,
        h: ROW_HEIGHT,
        text: device.name,
        color: 0xffffff,
        align_v: align.CENTER_V,
        align_h: align.LEFT,
        text_style: text_style.CHAR_WRAP,
        text_size: px(30),
      });

      const slideSwitch = layout.addWidget(
        widget.SLIDE_SWITCH,
        {
          x: switchX,
          y: rowY + (ROW_HEIGHT - SWITCH_HEIGHT) / 2 + SWITCH_VISUAL_OFFSET,
          w: SWITCH_WIDTH,
          h: SWITCH_HEIGHT,

          checked: Boolean(device.state),

          checked_change_func: (slideSwitch, checked) => {
            this.setDeviceState(device, checked, slideSwitch);
          },
        }
      );

      layout.addSpacer(ROW_HEIGHT + layout.gap);

      return slideSwitch;
    },

    setDeviceState(device, state, slideSwitch) {
      const requestId = this._devicesRequestId;

      logger.log(`Setting ${device.name} to ${state}`);

      this.request({
        method: "SET_DEVICE_STATE",
        params: {
          did: device.did,
          state,
        },
      })
        .then((response) => {
          if (requestId !== this._devicesRequestId) return;

          const { result = {} } = response;

          if (result.error || result.status >= 400) {
            throw new Error(
              result.error || `HTTP ${result.status}`
            );
          }

          device.state = state;

          logger.log(
            `Device command response: ${JSON.stringify(result)}`
          );

          return this.loadDevices();
        })
        .catch((error) => {
          if (requestId !== this._devicesRequestId) return;

          logger.log(`SET_DEVICE_STATE error: ${String(error)}`);
          vibrateError();

          slideSwitch.setProperty(
            prop.CHECKED,
            Boolean(device.state)
          );

          this.showMessage(`Failed: ${device.name}`);
        });
    },

    showMessage(message) {
      logger.log(message);
    },

    onDestroy() {
      this._devicesRequestId = (this._devicesRequestId || 0) + 1;
      this.clearPage();
    },
  })
);