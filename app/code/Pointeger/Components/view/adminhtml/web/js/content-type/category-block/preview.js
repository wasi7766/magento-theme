/**
 * @copyright Copyright (c) 2024 Pointeger, Ltd. (https://pointeger.com/)
 * @author    Pointeger <info@pointeger.com>
 * @license   MIT
 */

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
                const titleValue = data.categoryblock_region_title;

                // Find banner element by title and if jj styling is enabled
                document.querySelectorAll(".categoryblock-region-title").forEach(function(element) {
                    if (element.textContent.trim() === titleValue && data.jj_styling_category_block === "true") {
                        const categoryBlock = element.closest(".category-block-wrapper");
                        if (categoryBlock) {
                            categoryBlock.classList.add('jj-styling-category-block');
                            categoryBlock.classList.add('jj-typography');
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
