/**
 * @copyright Copyright (c) 2024 Pointeger, Ltd. (https://pointeger.com/)
 * @author    Pointeger <info@pointeger.com>
 * @license   MIT
 */

define([
    'jquery',
    'underscore',
    'matchMedia',
    'Magento_PageBuilder/js/utils/breakpoints',
    'Magento_PageBuilder/js/events',
    'swiperjs'
], function ($, _, mediaCheck, breakpointsUtils, events, Swiper) {
    'use strict';

    /**
     * Build swiper
     *
     * @param {jQuery} $carouselElement
     * @param {Object} config
     */
    function buildSwiper($carouselElement, config) {
        new Swiper($carouselElement, config);
    }

    /**
     * Initialize slider.
     *
     * @param {Object} $element
     * @param {Object} swiperConfig
     * @param {Object} breakpoint
     */
    function initSlider($element, swiperConfig, breakpoint) {
        const $carouselElement = $element.querySelector('.category-block-wrapper .swiper');

        buildSwiper($carouselElement, swiperConfig);
    }

    return function (config, element) {
        const $element = element[0],
            currentViewport = config.currentViewport,
            currentBreakpoint = config.breakpoints[currentViewport];

        let swiperConfig = {
            slidesPerView: 'auto',
            spaceBetween: 8
        };

        _.each(config.breakpoints, function (breakpoint) {
            mediaCheck({
                media: breakpointsUtils.buildMedia(breakpoint.conditions),

                /** @inheritdoc */
                entry: function () {
                    initSlider($element, swiperConfig, breakpoint);
                }
            });
        });

        //initialize slider when content type is added in mobile viewport
        if (currentViewport === 'mobile') {
            initSlider($element, swiperConfig, currentBreakpoint);
        }

        events.on('stage:viewportChangeAfter', function (args) {
            const breakpoint = config.breakpoints[args.viewport];

            initSlider($element, swiperConfig, breakpoint);
        });

        if($($element).data('jjCategoryBlockStack') == true){
            $($element.querySelector('.categoryblock-banner .swiper-wrapper')).addClass('mobile-stack');
        }
        // Add JJ styling
        if($($element).data('jj-styling-category-block')){
            $($element.querySelector('.category-block-wrapper')).addClass('jj-styling-category-block');
        }

        if(window.toggleDastyabTypography) {
            $($element.querySelector('.category-block-wrapper')).addClass('jj-typography');
        }
    };
});
