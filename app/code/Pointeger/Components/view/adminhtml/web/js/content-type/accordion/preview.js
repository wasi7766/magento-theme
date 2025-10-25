define([
    'jquery',
    'Magento_PageBuilder/js/content-type/preview',
    "Magento_PageBuilder/js/content-type-menu/option",
    "mage/translate",
    "Magento_PageBuilder/js/config",
    "Magento_PageBuilder/js/content-type-factory",
], function ($, PreviewBase, _option, _translate, _config, _contentTypeFactory) {
    'use strict';

    function Preview(parent, config, stageId) {
        PreviewBase.call(this, parent, config, stageId);

        this.dispatchAfterRenderEvent = function () {

            const data = this.contentType.dataStore.getState();
            if (data) {
                const titleValue = data.accordion_title;

                // Find Accordion element by title and if jj styling is enabled
                document.querySelectorAll(".accordion_title").forEach(function (element) {
                    if (element.textContent.trim() === titleValue && data.jj_styling_accordion === "true") {
                        const accordion = element.closest(".accordion-wrapper");
                        if (accordion) {
                            accordion.classList.add('jj-styling-accordion');
                            accordion.classList.add('jj-typography');
                        }
                    }
                });
            }
        };
    }

    Preview.prototype = Object.create(PreviewBase.prototype);
    var $super = PreviewBase.prototype;

    Preview.prototype.addItem = function addAccordionItem() {
        var _this1 = this;

        (0, _contentTypeFactory)(_config.getContentTypeConfig("pointeger_accordion_item")
            , this.contentType, this.contentType.stageId).then(function (accordion_item) {
            _this1.contentType.addChild(accordion_item, _this1.contentType.children().length);
        });
    }

    Preview.prototype.retrieveOptions = function retrieveOptions() {
        var options = $super.retrieveOptions.call(this, arguments);
        options.remove.icon = "<i class='icon-admin-pagebuilder-error'></i>";
        options.edit.title = "Open Editor";
        options.remove.title = "Delete";

        options.add = new _option({
            preview: this,
            icon: "<i class='icon-pagebuilder-add'></i>",
            title: (0, _translate)("Add"),
            action: this.addItem,
            classes: ["add-child"],
            sort: 10
        });
        return options;
    };

    return Preview;
});
