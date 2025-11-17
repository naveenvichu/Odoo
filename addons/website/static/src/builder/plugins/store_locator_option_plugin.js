import { BuilderAction } from "@html_builder/core/builder_action";
import { Plugin } from "@html_editor/plugin";
import { registry } from "@web/core/registry";
import { StoreLocatorOption } from "./store_locator_option";
import { ConfirmationDialog } from "@web/core/confirmation_dialog/confirmation_dialog";
import { _t } from "@web/core/l10n/translation";
import { RPCError } from "@web/core/network/rpc";
import { formatOpeningHours } from "@website/components/location_selector/utils";

class StoreLocatorOptionPlugin extends Plugin {
    static id = "storeLocatorOption";
    resources = {
        builder_options: [StoreLocatorOption],
        builder_actions: {
            AddLocationToStoreLocatorAction,
        },
        clean_for_save_handlers: this.cleanForSave.bind(this),
    };

    cleanForSave({ root }) {
        // Remove store_locator snippets without entries
        const storeLocatorSnippets = root.querySelectorAll(".s_store_locator");
        storeLocatorSnippets.forEach((snippet) => {
            const locationList = JSON.parse(snippet.dataset.locationsList || "[]");
            if (locationList.length == 0) {
                snippet.remove();
            }
        });
    }
}

export class AddLocationToStoreLocatorAction extends BuilderAction {
    static id = "addLocationToStoreLocator";

    async load({ editingElement, value }) {
        const newLocationsList = JSON.parse(value);
        const oldLocationsList = JSON.parse(editingElement.dataset.locationsList || "[]");
        if (oldLocationsList.length < newLocationsList.length) {
            // We are adding a location (could be called when removing an item too)
            const newLocation = newLocationsList.at(-1);
            if (!newLocation.partner_latitude && !newLocation.partner_longitude) {
                // If the new entry does not have geolocation yet, we geolocalize it now
                // (the geolocation data may have been added already by other modules)
                await this.services.orm.call("res.partner", "geo_localize", [newLocation.id]);
                const newLocationCoordinates = await this.services.orm.read(
                    "res.partner",
                    [newLocation.id],
                    ["partner_latitude", "partner_longitude"]
                );
                newLocation.partner_latitude = newLocationCoordinates[0].partner_latitude;
                newLocation.partner_longitude = newLocationCoordinates[0].partner_longitude;
            }
            let calendarId;
            try {
                calendarId = await this.services.orm.searchRead(
                    "stock.warehouse",
                    [["partner_id", "=", newLocation.id]],
                    ["opening_hours"]
                );
            } catch (error) {
                // If website_sale_collect is not installed, the model does not exist
                if (!(error instanceof RPCError)) {
                    throw error;
                }
            }
            if (calendarId.length) {
                const newLocationCalendar = await this.services.orm.searchRead(
                    "resource.calendar.attendance",
                    [
                        ["day_period", "!=", "lunch"],
                        ["calendar_id", "=", calendarId[0].opening_hours[0]],
                    ],
                    ["calendar_id", "dayofweek", "day_period", "hour_from", "hour_to"]
                );
                newLocation.opening_hours = formatOpeningHours(newLocationCalendar);
            }
        }
        return { oldLocationsList, newLocationsList };
    }

    apply({ editingElement, loadResult }) {
        const { oldLocationsList, newLocationsList } = loadResult;
        if (oldLocationsList.length < newLocationsList.length) {
            const newLocation = newLocationsList.at(-1);
            if (!newLocation.partner_latitude && !newLocation.partner_longitude) {
                // If geolocation failed, we display an error message and do not add the entry
                this.services.dialog.add(ConfirmationDialog, {
                    title: _t("Geolocation Failed"),
                    body: _t(
                        "This location could not be geolocalized. Please make sure that the address is complete and correct."
                    ),
                });
                return;
            }
        }
        editingElement.dataset.locationsList = JSON.stringify(newLocationsList);
    }

    getValue({ editingElement }) {
        return editingElement.dataset.locationsList;
    }
}

registry.category("website-plugins").add(StoreLocatorOptionPlugin.id, StoreLocatorOptionPlugin);
