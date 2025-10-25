define([
    'jquery',
    'Magento_PageBuilder/js/content-type/preview',
    "Magento_PageBuilder/js/content-type-menu/option",
    "mage/translate",
], function ($, PreviewBase, _option, _translate) {
    'use strict';

    function Preview(parent, config, stageId) {
        PreviewBase.call(this, parent, config, stageId);
    }

    Preview.prototype = Object.create(PreviewBase.prototype);
    var $super = PreviewBase.prototype;

    Preview.prototype.retrieveOptions = function retrieveOptions() {
        var options = $super.retrieveOptions.call(this, arguments);
        options.remove.icon = "<i class='icon-admin-pagebuilder-error'></i>";
        options.edit.title = "Open Editor";
        options.remove.title = "Delete";
        delete options.move;
        delete options.title;
        return options;
    };

    return Preview;
});
