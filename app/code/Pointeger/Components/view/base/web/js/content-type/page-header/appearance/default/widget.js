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
        if ($($element).data('jjPageHeader')) {
            $($element.querySelector('.page-header-wrapper')).addClass('jj-typography');
        } else if (window.toggleDastyabTypography) {
            $($element.querySelector('.page-header-wrapper')).addClass('jj-typography');
        }
    };
});
