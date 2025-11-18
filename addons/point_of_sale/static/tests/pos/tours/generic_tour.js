<<<<<<< 5af512cdf33a0b74883a9f1b65833a460f12f07a:addons/point_of_sale/static/tests/pos/tours/generic_tour.js
import * as Chrome from "@point_of_sale/../tests/pos/tours/utils/chrome_util";
import * as Dialog from "@point_of_sale/../tests/generic_helpers/dialog_util";
import * as ProductScreen from "@point_of_sale/../tests/pos/tours/utils/product_screen_util";
import * as PaymentScreen from "@point_of_sale/../tests/pos/tours/utils/payment_screen_util";
import { GenericHooks } from "@point_of_sale/../tests/pos/tours/utils/generic_hooks";
||||||| 73304864572cf703758687302026b83e54e89468:addons/point_of_sale/static/tests/tours/generic_tour.js
import * as Chrome from "@point_of_sale/../tests/tours/utils/chrome_util";
import * as Dialog from "@point_of_sale/../tests/tours/utils/dialog_util";
import * as ProductScreen from "@point_of_sale/../tests/tours/utils/product_screen_util";
import * as PaymentScreen from "@point_of_sale/../tests/tours/utils/payment_screen_util";
import { GenericHooks } from "@point_of_sale/../tests/tours/utils/generic_hooks";
=======
import * as Chrome from "@point_of_sale/../tests/tours/utils/chrome_util";
import * as Dialog from "@point_of_sale/../tests/tours/utils/dialog_util";
import * as ProductScreen from "@point_of_sale/../tests/tours/utils/product_screen_util";
import * as PaymentScreen from "@point_of_sale/../tests/tours/utils/payment_screen_util";
import * as ReceiptScreen from "@point_of_sale/../tests/tours/utils/receipt_screen_util";
import { GenericHooks } from "@point_of_sale/../tests/tours/utils/generic_hooks";
>>>>>>> e207bd89eccd53489d0f6bb5700a47f72d70aa7b:addons/point_of_sale/static/tests/tours/generic_tour.js
import { registry } from "@web/core/registry";

//This tour is meant to be run on all localizations
registry.category("web_tour.tours").add("generic_localization_tour", {
    steps: () =>
        [
            Chrome.startPoS().map((step) => ({ ...step, timeout: 20000 })),
            Dialog.confirm("Open Register"),
            ProductScreen.clickPartnerButton(),
            ProductScreen.clickCustomer("AAAA Generic Partner"),
            ProductScreen.clickDisplayedProduct("Whiteboard Pen"),
            ProductScreen.clickDisplayedProduct("Wall Shelf Unit"),
            ProductScreen.clickPayButton(),
            PaymentScreen.clickPaymentMethod("Cash"),
            PaymentScreen.clickValidate(),
            GenericHooks.afterValidateHook(),
<<<<<<< 5af512cdf33a0b74883a9f1b65833a460f12f07a:addons/point_of_sale/static/tests/pos/tours/generic_tour.js
            {
                timeout: 20000,
                content: "receipt screen is shown",
                trigger: ".pos .receipt-screen",
            },
            ProductScreen.closePos(),
            Dialog.confirm("Close Register"),
            Dialog.confirm(),
||||||| 73304864572cf703758687302026b83e54e89468:addons/point_of_sale/static/tests/tours/generic_tour.js
            ProductScreen.closePos(),
            Dialog.confirm("Close Register"),
=======
>>>>>>> e207bd89eccd53489d0f6bb5700a47f72d70aa7b:addons/point_of_sale/static/tests/tours/generic_tour.js
            {
<<<<<<< 5af512cdf33a0b74883a9f1b65833a460f12f07a:addons/point_of_sale/static/tests/pos/tours/generic_tour.js
                trigger: "button:contains(backend)",
                run: "click",
                expectUnloadPage: true,
                timeout: 20000,
||||||| 73304864572cf703758687302026b83e54e89468:addons/point_of_sale/static/tests/tours/generic_tour.js
                trigger: "button:contains(backend)",
                run: "click",
                expectUnloadPage: true,
=======
                timeout: 20000,
                content: "receipt screen is shown",
                trigger: ".pos .receipt-screen",
>>>>>>> e207bd89eccd53489d0f6bb5700a47f72d70aa7b:addons/point_of_sale/static/tests/tours/generic_tour.js
            },
            ReceiptScreen.clickNextOrder(),
            ProductScreen.isShown(),
            Chrome.endTour(),
        ].flat(),
});
