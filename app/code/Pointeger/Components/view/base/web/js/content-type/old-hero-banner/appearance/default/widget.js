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

        if (window.toggleDastyabTypography) {
            $($element.querySelector('.hero-banner')).addClass('jj-typography');
        }

        const infoIcon = $($element.querySelector('.info-icon'));
        const infoBubble = $($element.querySelector('.info-bubble'));

        infoIcon.click(function(){
            if (infoBubble.css('display') === 'none') {
                infoBubble.css('display', 'flex');
            } else {
                infoBubble.css('display', 'none');
            }
        })
    };
});
