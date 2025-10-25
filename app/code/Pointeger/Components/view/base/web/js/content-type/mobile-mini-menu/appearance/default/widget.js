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
        if ($element.getAttribute('data-jj-mobile-mini-menu') === 'true') {
            $($element.querySelector('.mobile-mini-menu-wrapper')).addClass('jj-styling-mobile-mini-menu');
        }

        if (window.toggleDastyabTypography) {
            $($element.querySelector('.mobile-mini-menu-wrapper')).addClass('jj-typography');
        }
    };
});
