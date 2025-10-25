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
                const titleText = data.title_text.toUpperCase();
                const labelText = data.label_1.toUpperCase();

                if (titleText) {
                    // Find mobile mini menu by title text and if jj styling is enabled
                    document.querySelectorAll(".mobile-mini-menu-wrapper").forEach(function(element) {
                        if (element.innerText.startsWith(titleText) && data.jj_styling_mobile_mini_menu === "true") {
                            const mobileMiniMenu = element.closest(".mobile-mini-menu-wrapper");
                            if (mobileMiniMenu) {
                                mobileMiniMenu.classList.add('jj-styling-mobile-mini-menu');
                                mobileMiniMenu.classList.add('jj-typography');
                            }
                        }
                    });
                } else {
                    // Find mobile mini menu by first label and if jj styling is enabled
                    document.querySelectorAll(".mobile-mini-menu-wrapper").forEach(function(element) {
                        if (element.innerText.startsWith(labelText) && data.jj_styling_mobile_mini_menu === "true") {
                            const mobileMiniMenu = element.closest(".mobile-mini-menu-wrapper");
                            if (mobileMiniMenu) {
                                mobileMiniMenu.classList.add('jj-styling-mobile-mini-menu');
                                mobileMiniMenu.classList.add('jj-typography');
                            }
                        }
                    });
                }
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
