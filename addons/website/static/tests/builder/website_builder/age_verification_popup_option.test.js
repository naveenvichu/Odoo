import { expect, test } from "@odoo/hoot";
import { waitFor } from "@odoo/hoot-dom";
import { contains } from "@web/../tests/web_test_helpers";
import {
    defineWebsiteModels,
    setupWebsiteBuilderWithSnippet,
} from "@website/../tests/builder/website_helpers";

defineWebsiteModels();

test("Age Verification Popup Options Works correctly", async () => {
    await setupWebsiteBuilderWithSnippet("s_age_verification_popup", {
        loadIframeBundles: true,
        loadAssetsFrontendJS: true,
    });
    await contains(":iframe .s_age_verification_popup .modal").click();
    await waitFor(".options-container");
    expect("[data-label='Display']").toHaveCount(0);
    expect("[data-label='Delay']").toHaveCount(0);
    expect("[data-label='Confirmation'] .dropdown-toggle").toHaveText("Yes or No");
    expect(
        ":iframe #age_confirmation_block .o_age_verification_yes_btn + .o_age_verification_no_btn"
    ).toHaveCount(1);
    expect("[data-label='Minimum Age']").toHaveCount(0);
    await contains("[data-label='Confirmation'] .dropdown-toggle").click();
    await contains(".o-dropdown-item:contains('Birth Year')").click();
    expect(":iframe .o_age_verification_birth_year + .o_age_verify_btn.oe_unremovable").toHaveCount(
        1
    );
    expect("[data-label='Minimum Age'] input").toHaveValue("18");
    await contains("[data-label='Minimum Age'] input").edit("20");
    expect(":iframe .s_age_verification_popup .modal[data-min-age='20']").toHaveCount(1);
    await contains("[data-label='Confirmation'] .dropdown-toggle").click();
    await contains(".o-dropdown-item:contains('Birth Date')").click();
    expect(":iframe .o_age_verification_birth_date").toHaveCount(1);
    expect(":iframe .o_age_verify_btn.oe_unremovable").toHaveCount(1);
    expect("[data-label='Minimum Age'] input").toHaveCount(1);
    expect("[data-label='Error Message']").toHaveCount(0);
    await contains(".fa-eye-slash[data-action-id='setCustomErrorMessage']").click();
    await contains("[data-label='Error Message'] input").edit("Test Invalid Age Error Message");
    expect(
        ":iframe .s_age_verification_popup .modal[data-error-message='Test Invalid Age Error Message']"
    ).toHaveCount(1);
});
