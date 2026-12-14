import { px, log as Logger } from "@zos/utils";
import { configurePage } from "../modules/ui-helpers";
import PageLayout from "../modules/page-layout";
import { BasePage } from "@zeppos/zml/base-page";
import { vibrateError } from "../modules/feedback";

const logger = Logger.getLogger("login");

Page(
  BasePage({
    state: {
      qrContent: null,
      status: "Starting login...",
      layout: null,
    },

    onInit() {
      configurePage();
    },

    build() {
      this.state.layout = new PageLayout();
      this.render();
      this.startLogin();
    },

    clearPage() {
      if (this.state.layout) {
        this.state.layout.clear();
      }
    },

    render() {
      const layout = this.state.layout;
      if (!layout) return;

      layout.clear();

      layout.addText("Xiaomi Login", {
        height: px(50),
        fontSize: px(40),
      });

      if (
        this.state.status === "waiting_for_scan" &&
        this.state.qrContent
      ) {
        layout.addText("Scan with QR Scanner", {
          height: px(50),
          fontSize: px(24),
        });

        layout.addQRCode(this.state.qrContent);
      } else {
        layout.addText(this.state.status, {
          height: px(50),
          fontSize: px(24),
        });
      }
    },

    startLogin() {
      const requestId = (this._loginRequestId || 0) + 1;
      this._loginRequestId = requestId;

      this.request({
        method: "START_QR_LOGIN",
      })
        .then((response) => {
          if (requestId !== this._loginRequestId) return;

          const { result = {} } = response;
          const data = result.data;

          if (result.error) {
            throw new Error(result.error);
          }

          if (!data || !data.status) {
            throw new Error("Invalid login response");
          }

          if (data.status === "authenticated") {
            this.state.status = "Already authenticated";
            this.render();
            return;
          }

          if (data.status !== "waiting_for_scan" || !data.content) {
            throw new Error("QR login was not started");
          }

          this.state.qrContent = data.content;
          this.state.status = "waiting_for_scan";
          this.render();
          this.checkLoginStatus(requestId);
        })
        .catch((error) => {
          if (requestId !== this._loginRequestId) return;

          logger.log(`START_QR_LOGIN error: ${String(error)}`);
          vibrateError();

          this.state.status = "Failed to start login";
          this.render();
        });
    },

    checkLoginStatus(requestId) {
      this.request({
        method: "GET_LOGIN_STATUS",
      })
        .then((response) => {
          if (requestId !== this._loginRequestId) return;

          const { result = {} } = response;
          const data = result.data;

          if (data?.status === "authenticated") {
            this.state.status = "Login successful";
            this.state.qrContent = null;
            logger.log("Xiaomi login successful");
            this.render();
            return;
          }

          if (data?.status === "failed") {
            this.state.status = "Login failed";
            this.state.qrContent = null;
            this.render();
          }

          // Polling will be added after we verify the QR rendering.
        })
        .catch((error) => {
          if (requestId !== this._loginRequestId) return;

          logger.log(`GET_LOGIN_STATUS error: ${String(error)}`);
          vibrateError();
        });
    },

    onDestroy() {
      this._loginRequestId = (this._loginRequestId || 0) + 1;
      this.clearPage();
      this.state.layout = null;
    },
  })
);