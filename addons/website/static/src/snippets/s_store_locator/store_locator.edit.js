import { registry } from "@web/core/registry";
import { StoreLocator } from "./store_locator";
import { RPCError } from "@web/core/network/rpc";
import { formatOpeningHours } from "@website/components/location_selector/utils";

const StoreLocatorEdit = (I) =>
    class extends I {
        async willStart() {
            // Query the database and compare the current locations data with the
            // data saved in this.el.dataset. If an address changed, re-geolocalize
            // it. Update opening hours when existing. Finally, save the new
            // data in this.el.dataset.
            const locationsList = JSON.parse(this.el.dataset.locationsList || "[]");
            const locationsId = locationsList.map((entry) => entry.id);
            const locationsUpToDate = await this.services.orm.read("res.partner", locationsId, [
                "city",
                "contact_address_inline",
                "commercial_company_name",
                "country_id",
                "display_name",
                "email",
                "name",
                "partner_latitude",
                "partner_longitude",
                "phone",
                "street",
                "zip",
            ]);
            const locationsUpToDateMap = new Map(
                locationsUpToDate.map((location) => [location.id, location])
            );

            // Update geolocations only if address has changed
            const locationsToGeolocalize = [];
            locationsList.forEach((location) => {
                if (
                    location.contact_address_inline !=
                    locationsUpToDateMap.get(location.id).contact_address_inline
                ) {
                    locationsToGeolocalize.push(location.id);
                }
            });
            if (locationsToGeolocalize.length) {
                await this.services.orm.call("res.partner", "geo_localize", locationsToGeolocalize);
                const coordinatesData = await this.services.orm.read(
                    "res.partner",
                    locationsToGeolocalize,
                    ["partner_latitude", "partner_longitude"]
                );
                coordinatesData.forEach((location) => {
                    const loc = locationsUpToDateMap.get(location.id);
                    loc.partner_latitude = location.partner_latitude;
                    loc.partner_longitude = location.partner_longitude;
                });
            }

            // Update opening hours
            const updateCalendarsProms = [];
            let calendars;
            try {
                calendars = await this.services.orm.searchRead(
                    "stock.warehouse",
                    [["partner_id", "in", locationsId]],
                    ["partner_id", "opening_hours"]
                );
            } catch (error) {
                // If website_sale_collect is not installed, the model does not exist
                if (!(error instanceof RPCError)) {
                    throw error;
                }
            }
            if (calendars) {
                calendars.forEach((entry) => {
                    const partner_id = entry.partner_id[0];
                    const calendar_id = entry.opening_hours[0];
                    updateCalendarsProms.push(
                        this.services.orm
                            .searchRead(
                                "resource.calendar.attendance",
                                [
                                    ["day_period", "!=", "lunch"],
                                    ["calendar_id", "=", calendar_id],
                                ],
                                ["calendar_id", "dayofweek", "day_period", "hour_from", "hour_to"]
                            )
                            .then((opening_hours) => {
                                if (opening_hours.length) {
                                    const location = locationsUpToDateMap.get(partner_id);
                                    location.opening_hours = formatOpeningHours(opening_hours);
                                }
                            })
                    );
                });
                await Promise.all(updateCalendarsProms);
            }
            const newLocationsList = Array.from(locationsUpToDateMap.values());
            this.el.dataset.locationsList = JSON.stringify(newLocationsList);
        }

        start() {
            const locationList = JSON.parse(this.el.dataset.locationsList || "[]");
            if (locationList.length) {
                super.start();
            } else {
                this.renderAt("website.locationSelector.listIsEmpty");
            }
        }

        getConfigurationSnapshot() {
            // We keep only the map-related properties, because we dont want the
            // component to restart and flicker when irrelevant properties change
            // (e.g.: background settings).
            const keysToKeep = [
                "mapDetails",
                "mapHideOffscreenLocations",
                "mapSearchbar",
                "mapShowEmail",
                "mapShowPhone",
                "mapSidebar",
                "mapSidebarLocation",
                "mapZoom",
            ];
            const snapshot = JSON.parse(super.getConfigurationSnapshot() || "[]");
            const originalDataset = snapshot.dataset;
            const dataset = keysToKeep.reduce((acc, key) => {
                acc[key] = originalDataset[key];
                return acc;
            }, {});

            // We keep only the sorted locations ids from dataset.locationsList.
            // This is to make sure that if willStart changes the location order
            // the snapshot will still be the same.
            const originalLocationsList = JSON.parse(originalDataset.locationsList || "[]");
            const locationsIds = originalLocationsList.reduce((acc, location) => {
                acc.push(location.id);
                return acc;
            }, []);
            locationsIds.sort();

            return JSON.stringify({ dataset, locationsIds });
        }
    };

registry.category("public.interactions.edit").add("website.store_locator_edit", {
    Interaction: StoreLocator,
    mixin: StoreLocatorEdit,
});
