import {
    widget,
    align,
    text_style,
} from "@zos/ui";
import { px, log as Logger } from "@zos/utils";
import { configurePage } from "../modules/ui-helpers";
import PageLayout from "../modules/page-layout";
import { BasePage } from "@zeppos/zml/base-page";
import { vibrateError } from "../modules/feedback";

const logger = Logger.getLogger("sensors");

const NAME_HEIGHT = px(44);
const DATA_HEIGHT = px(44);
const ITEM_GAP = px(4);
const ITEM_HEIGHT = NAME_HEIGHT + DATA_HEIGHT + ITEM_GAP;

const SENSOR_ICONS = {
    temperature: "🌡️",
    humidity: "💧",
    battery: "🔋",
    batteryLow: "🪫",
};

Page(
    BasePage({
        state: {
            sensors: [],
            layout: null,
            message: null,
        },

        onInit() {
            configurePage();
        },

        build() {
            this.loadSensors();
        },

        onResume() {
            this.clearPage();
            this.loadSensors();
        },

        clearPage() {
            if (this.state.layout) {
                this.state.layout.clear();
                this.state.layout = null;
            }
        },
        loadSensors() {
            const requestId = (this._sensorsRequestId || 0) + 1;
            this._sensorsRequestId = requestId;

            this.state.message = "Loading sensors...";
            this.state.sensors = [];
            this.renderSensors();

            this.request({
                method: "GET_SENSORS",
            })
                .then((response) => {
                    if (requestId !== this._sensorsRequestId) return;

                    const { result = {} } = response;

                    if (result.error) {
                        throw new Error(result.error);
                    }

                    if (result.status === 404) {
                        this.state.sensors = [];
                        this.state.message =
                            "Update API for Sensors";
                        this.renderSensors();
                        return;
                    }

                    const sensors = result.data?.items;

                    if (!Array.isArray(sensors)) {
                        throw new Error("Invalid sensors response");
                    }

                    this.state.sensors = sensors;
                    this.state.message = null;
                    this.renderSensors();
                })
                .catch((error) => {
                    if (requestId !== this._sensorsRequestId) return;


                    logger.log(`GET_SENSORS error: ${String(error)}`);
                    vibrateError();

                    this.state.sensors = [];
                    this.state.message = "Failed to load sensors";
                    this.renderSensors();
                });
        },

        renderSensors() {
            this.clearPage();

            const layout = new PageLayout({
                scrollable: true,
                margin: px(72),
                top: px(40),
                gap: px(25),
            });

            this.state.layout = layout;

            layout.addText("Sensors", {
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

            if (this.state.sensors.length === 0) {
                layout.addText("No sensors found", {
                    height: px(50),
                    fontSize: px(24),
                });
                return;
            }

            for (const sensor of this.state.sensors) {
                this.createSensorItem(layout, sensor);
            }

            layout.addScrollSpacer(px(100));
        },

        createSensorItem(layout, sensor) {
            const sensorName = sensor.name;

            const temperature = sensor.data?.temperature?.value;
            const humidity = sensor.data?.["relative-humidity"]?.value;
            const battery = sensor.data?.["battery-level"]?.value;
            const batteryIcon = battery != null && battery <= 20
                ? SENSOR_ICONS.batteryLow
                : SENSOR_ICONS.battery;

            const itemX = layout.margin;
            const itemY = layout.getPosition();
            const itemWidth = layout.contentWidth;

            // First row: sensor name
            layout.addWidget(widget.TEXT, {
                x: itemX,
                y: itemY,
                w: itemWidth,
                h: NAME_HEIGHT,
                text: sensorName,
                color: 0xffffff,
                align_v: align.CENTER_V,
                align_h: align.CENTER_H,
                text_style: text_style.ELLIPSIS,
                text_size: px(28),
            });

            const metrics = [
                temperature != null
                    ? `${SENSOR_ICONS.temperature}${temperature}°`
                    : `${SENSOR_ICONS.temperature}--°`,

                humidity != null
                    ? `${SENSOR_ICONS.humidity}${humidity}%`
                    : `${SENSOR_ICONS.humidity}--%`,

                battery != null
                    ? `${batteryIcon}${battery}%`
                    : `${SENSOR_ICONS.battery}--%`,
            ];

            const sensorData = metrics.join("");

            // Second row: Sensor Data as string
            layout.addWidget(widget.TEXT, {
                x: itemX,
                y: itemY + NAME_HEIGHT + ITEM_GAP,
                w: itemWidth,
                h: DATA_HEIGHT,
                text: sensorData,
                color: 0xCBCBCB,
                align_v: align.CENTER_V,
                align_h: align.CENTER_H,
                text_style: text_style.NONE,
                text_size: px(28),
            });

            layout.addSpacer(ITEM_HEIGHT + layout.gap);
        },

        onDestroy() {
            this._sensorsRequestId = (this._sensorsRequestId || 0) + 1;
            this.clearPage();
        },
    })
)