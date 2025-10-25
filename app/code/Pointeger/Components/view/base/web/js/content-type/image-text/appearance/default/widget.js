/**
 * Copyright © Magento, Inc. All rights reserved.
 * See COPYING.txt for license details.
 */

define([
    'jquery',
    'underscore',
], function ($, _) {
    'use strict';

    return function (config, element) {
        const $element = element[0];

        // Add JJ styling
        if($($element).data('jjStylingImageText')){
            $($element.querySelector('.image-text-container')).addClass('jj-styling-image-text');
        }

        if(window.toggleDastyabTypography) {
            $($element.querySelector('.image-text-container')).addClass('jj-typography');
        }
    };
});
