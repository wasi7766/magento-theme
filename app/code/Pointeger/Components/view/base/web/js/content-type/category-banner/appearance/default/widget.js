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
        if($($element).data('jj-styling-category-banner')){
            $($element.querySelector('.category-banner')).addClass('jj-styling-category-banner');
        }

        if(window.toggleDastyabTypography) {
            $($element.querySelector('.category-banner')).addClass('jj-typography');
        }
    };
});
