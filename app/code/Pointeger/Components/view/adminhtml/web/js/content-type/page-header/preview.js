define([
    'Magento_PageBuilder/js/content-type/preview'
], function (PreviewBase) {
    'use strict';
    function Preview(parent, config, stageId) {
        PreviewBase.call(this, parent, config, stageId);

        this.dispatchAfterRenderEvent = function() {
            const data = this.contentType.dataStore.getState();
            if (data) {
                // Add jj styling if enabled
                document.querySelectorAll(".page-header-wrapper").forEach(function(element) {
                    if (data.jj_styling_page_header === "true") {
                        const wrapper = element.closest(".page-header-wrapper");
                        if (wrapper) {
                            wrapper.classList.add('jj-typography');
                        }
                    }
                });
            }
        };
    }

    Preview.prototype = Object.create(PreviewBase.prototype);
    var $super = PreviewBase.prototype;

    Preview.prototype.retrieveOptions = function retrieveOptions() {
        var options = $super.retrieveOptions.call(this, arguments);
        options.remove.icon = "<i class='icon-admin-pagebuilder-error'></i>";
        options.edit.title = "Open Editor";
        options.remove.title = "Delete";
        return options;
    };

    return Preview;
});
