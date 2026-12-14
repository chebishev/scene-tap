import { getText } from "@zos/i18n";
import { getPackageInfo } from "@zos/app";
import { px } from "@zos/utils";
import { configurePage } from "../modules/ui-helpers";
import PageLayout from "../modules/page-layout";

Page({
  build() {
    configurePage();

    const { name, version, vender } = getPackageInfo();

    const layout = new PageLayout({
      top: px(40),
      gap: px(24),
    });

    // App name and version
    layout.addText(
      `${name}${getText("ver")}${version}`,
      {
        height: px(50),
        fontSize: px(22),
      }
    );

    // Creator information and feedback
    layout.addText(
      `${getText("creator")}${vender}\n${getText("email")}`,
      {
        height: px(48),
        fontSize: px(19),
      }
    );

    // Creator's portfolio QR code
    layout.addQRCode(getText("link"));
  },
});