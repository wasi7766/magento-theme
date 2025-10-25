define([
    'Magento_PageBuilder/js/content-type/preview',
    'Magento_PageBuilder/js/uploader'
], function (PreviewBase, Uploader) {
    'use strict';

    function Preview(parent, config, stageId) {
        PreviewBase.call(this, parent, config, stageId);

        this.dispatchAfterRenderEvent = function() {

            const data = this.contentType.dataStore.getState();
            if (data) {
                const titleValue = data.title_1;

                // Find banner element by title and if jj styling is enabled
                document.querySelectorAll(".img-text-title .title").forEach(function(element) {
                    if (element.textContent.trim() === titleValue && data.jj_styling_image_text === "true") {
                        const imageText = element.closest(".image-text-wrapper");
                        if (imageText) {
                            imageText.classList.add('jj-styling-image-text');
                            imageText.classList.add('jj-typography');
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
