define([
    'jquery',
    'underscore',
    'tabs',
    'domReady!'
], function ($, _, mageTemplate) {
    'use strict';

    return function (config, element) {
        const $element = element[0];

        // Add JJ styling
        if ($($element).data('jj-styling-accordion')) {
            $($element.querySelector('.accordion-wrapper')).addClass('jj-styling-accordion');
        }

        if (window.toggleDastyabTypography) {
            $($element.querySelector('.accordion-wrapper')).addClass('jj-typography');
        }

        let accordionItemContainer = $(".accordion-item-container");
        if (accordionItemContainer.length) {
            accordionItemContainer.tabs({
                "collapsible": true,
                active: -1,
                animate: {
                    duration: 400,
                    easing: "linear",
                },
                closedState: "closed-tab",
                openedState: "opened-tab"
            });
        }
    };
});

