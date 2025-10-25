/**
 * Copyright © Magento, Inc. All rights reserved.
 * See COPYING.txt for license details.
 */

define([
    'jquery',
    'underscore',
    'matchMedia',
    'Magento_PageBuilder/js/events',
    'swiperjs'
], function ($, _, mediaCheck, events, Swiper) {
    'use strict';

    return function (config, element) {
        const $element = element[0];
        let swiperConfig2 = {
            spaceBetween: 10,
            slidesPerView: 3,
            freeMode: true,
            watchSlidesProgress: true,
        };

        let swiperConfig = {
            effect: 'fade',
            fadeEffect: {
                crossFade: true
            },
            slidesPerView: 'auto',
            spaceBetween: 8,
            loop: element.data('infinite-loop')
        };

        swiperConfig.navigation = {
            nextEl: '.swiper-button-next',
            prevEl: '.swiper-button-prev'
        };

        swiperConfig.pagination = {
            el: '.swiper-pagination'
        };

        const $carouselElement = $element.querySelector('.press-region-wrapper .swiper');
        const $carouselElement2 = $element.querySelector('.pagination-logos.swiper2');

        //Initialize thumb slider
        const swiper2 = new Swiper($carouselElement2, swiperConfig2);

        swiperConfig.thumbs = {
            swiper: swiper2
        }

        //Initialize quote slider
        new Swiper($carouselElement, swiperConfig);

        // Add JJ styling
        if ($($element).data('jj-styling')) {
            $($element.querySelector('.press-container')).addClass('jj-styling');
        }

        if (window.toggleDastyabTypography) {
            $($element.querySelector('.press-container')).addClass('jj-styling');
        }
    };
});
