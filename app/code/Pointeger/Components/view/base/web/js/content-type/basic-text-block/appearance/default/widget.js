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
        if ($element.getAttribute('data-jj-basic-text-block') === 'true') {
            $($element.querySelector('.basic-text-block-wrapper')).addClass('jj-styling-basic-text-block');
        }

        if (window.toggleDastyabTypography) {
            $($element.querySelector('.basic-text-block-wrapper')).addClass('jj-typography');
        }
    };
});
