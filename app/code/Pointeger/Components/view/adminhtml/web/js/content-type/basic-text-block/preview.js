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
                const paragraphText = data.paragraph_text;

                // Find basic text block by paragraph text and if jj styling is enabled
                document.querySelectorAll(".basic-text-block-paragraph").forEach(function(element) {
                    if (element.textContent.trim() === paragraphText && data.jj_styling_basic_text_block === "true") {
                        const basicTextBlock = element.closest(".basic-text-block-wrapper");
                        if (basicTextBlock) {
                            basicTextBlock.classList.add('jj-styling-basic-text-block');
                            basicTextBlock.classList.add('jj-typography');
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
