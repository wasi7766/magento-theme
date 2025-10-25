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
    'swiperjs',
    'mage/url',
], function ($, _, mediaCheck, breakpointsUtils, events, Swiper, url) {
    'use strict';

    let loadFilter = null;
    let swiperFilters = {};

    /**
     * Build swiper
     *
     * @param {jQuery} $carouselElement
     * @param {Object} config
     */
    function buildSwiper($carouselElement, config) {
        return new Swiper($carouselElement, config);
    }

    /**
     * Decode conditions
     *
     * @param content
     */
    const decodeWysiwygCharacters = function decodeWysiwygCharacters(content) {
        return content.replace(/\^\[/g, "{").replace(/\^\]/g, "}").replace(/`/g, "\"").replace(/\|/g, "\\").replace(/&lt;/g, "<").replace(/&gt;/g, ">");
    };

    /**
     * Encode conditions
     *
     * @param content
     */
    const encodeWysiwygCharacters = function encodeWysiwygCharacters(content) {
        return content.replace(/\{/g, "^[").replace(/\}/g, "^]").replace(/"/g, "`").replace(/\\/g, "|").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    }

    /**
     * Initialize slider.
     *
     * @param {Object} $element
     * @param {Object} swiperConfig
     * @param {Object} breakpoint
     */

    function initSlider($element, swiperConfig, breakpoint) {
        const $carouselElement = $element.querySelector('.builder-product-slider .swiper');
        const $filterMenu = $element.querySelector('.filter-menu .swiper-menu');

        $($element.querySelector('.slider-title')).text($($element).data('title'));
        if ($($element).data('button-text') !== "") {
            $($element.querySelector('.product-slider-button')).show();
            $($element.querySelector('.product-slider-button a')).addClass('slider-button');
            $($element.querySelector('.slider-button')).html($($element).data('button-text'));
            $($element.querySelector('.slider-button')).attr('href',$($element).data('button-link'));
        } else {
            $($element.querySelector('.product-slider-button')).hide();
            $($element.querySelector('.product-slider-button a')).removeClass('slider-button');
        }

        // Add JJ styling
        if($($element).data('jj-styling-product-slider')){
            $($element.querySelector('.builder-product-slider')).addClass('jj-styling-product-slider');
        }

        let filtersWithLabelsCount = 0;
        //Add filter menu items
        if ($($element).data('filterMenuEnabled')) {
            const filterMenuMaxLength = 5;
            for (let i = 1; i < filterMenuMaxLength+1; i++) {
                if ($($element).data('filter-label-' + i) !== "") {
                    filtersWithLabelsCount++;
                    const filterMenuItem = $($element.querySelector('.filter-menu-item-' + i));
                    filterMenuItem.css('display', 'flex');
                    filterMenuItem.text($($element).data('filter-label-' + i));
                    filterMenuItem.off('click');
                    filterMenuItem.click(function(){
                        // Check if clicked filter menu item is already selected
                        filterMenuItem.data().selected = !!filterMenuItem.hasClass('selected');
                        // Save clicked menu item class to add "selected" class in ajax request
                        filterMenuItem.data().selectedMenuItemClass= '.filter-menu-item-' + i;
                        // If clicked filter menu item isn't selected already, get filter condition
                        if (!filterMenuItem.data().selected) {
                            if (i > 1) {
                                // Get base conditions and decode
                                let filterConditions = decodeWysiwygCharacters(filterMenuItem.data().conditions);
                                filterConditions = JSON.parse(filterConditions);
                                filterConditions['1--1'].attribute = $($element).data('conditionOptionFilter-' + i);
                                // Check if filtered by SKU or Category
                                if ($($element).data('conditionOptionFilter-' + i) === "sku") {
                                    // Set filter condition SKU values and operator
                                    filterConditions['1--1'].value = $($element).data('skuFilter-' + i);
                                    filterConditions['1--1'].operator = "()";
                                } else if ($($element).data('conditionOptionFilter-' + i) === "category_ids") {
                                    // Set filter condition Category ID and operator
                                    filterConditions['1--1'].value = $($element).data('categoryIdsFilter-' + i);
                                    filterConditions['1--1'].operator = "==";
                                }
                                filterConditions = JSON.stringify(filterConditions);
                                filterConditions = encodeWysiwygCharacters(filterConditions);
                                // Save filter conditions for ajax request
                                filterMenuItem.data().filterConditions = filterConditions;
                                // Save filter sort order for ajax request
                                filterMenuItem.data().sortOrderFilter = $($element).data('sortOrderFilter-' + i);
                                // Save filter button text for ajax request
                                filterMenuItem.data().filterButtonLabel = $($element).data('filterButtonLabel-' + i);
                                // Save filter button link for ajax request
                                filterMenuItem.data().filterButtonLink = $($element).data('filterButtonLink-' + i);

                            }
                            // Save slider element for ajax request
                            filterMenuItem.data().sliderElement = $element;
                            if(loadFilter !== null) {
                                loadFilter(filterMenuItem.data());
                            }
                        }
                    })
                }
            }
            if (filtersWithLabelsCount > 1) {
                $($element.querySelector('.filter-menu')).css('display', 'block');
            }
        }

        let swiperConfigFilter = {
            slidesPerView: 'auto',
            updateOnWindowResize: true
        };

        buildSwiper($carouselElement, swiperConfig);
        if (window.innerWidth <= 768) {
            $('.filter-menu-item').addClass('swiper-slide');
            const sliderTitle = $($element).data('title');
            swiperFilters[sliderTitle] = buildSwiper($filterMenu, swiperConfigFilter);
        } else {
            $('.filter-menu-item').removeClass('swiper-slide');
            $('.filter-menu-item').css('width', '');
        }
    }

    return function (config, element) {
        const $element = element[0],
            currentViewport = config.currentViewport,
            currentBreakpoint = config.breakpoints[currentViewport];

        let swiperConfig = {
            slidesPerView: 'auto',
            spaceBetween: 8,
            loop: element.data('infinite-loop')
        };

        if (element.data('show-arrows')) {
            swiperConfig.navigation = {
                nextEl: '.swiper-next-custom',
                prevEl: '.swiper-prev-custom'
            };
        }

        const updateFilterButton = function (filterData) {
            $(filterData.sliderElement.querySelectorAll('.filter-menu-item')).removeClass('selected');
            if (!filterData.selected) {
                $(filterData.sliderElement.querySelector(filterData.selectedMenuItemClass)).addClass('selected');
            }
        }

        loadFilter = function (filterData) {
            // Disable filter buttons while loading
            $('.filter-menu-item').css('pointer-events', 'none');

            $(filterData.sliderElement.querySelector('.swiper')).addClass('swiper-loading');
            $(filterData.sliderElement.querySelector('.product-slider-button')).addClass('product-slider-button-loading');

            updateFilterButton(filterData);

            $.ajax({
                url: url.build('product_slider/widget/slider'),
                data: {
                    conditions_encoded: filterData.conditions,
                    store: filterData.store,
                    filter_conditions_encoded: filterData.filterConditions,
                    product_count: filterData.count,
                    sort_order_filter: filterData.sortOrderFilter,
                    sort_order_base: filterData.sortorder
                },
                type: 'POST',
                success: function (response) {
                    $(filterData.sliderElement.querySelector('.builder-product-slider')).replaceWith(response.html);

                    $('.filter-menu-item').on('click', function(event) {
                        event.preventDefault();
                    });

                    _.each(config.breakpoints, function (breakpoint) {
                        mediaCheck({
                            media: breakpointsUtils.buildMedia(breakpoint.conditions),

                            /** @inheritdoc */
                            entry: function () {
                                initSlider(filterData.sliderElement, swiperConfig, breakpoint);
                            }
                        });
                    });

                    //initialize slider when content type is added in mobile viewport
                    if (currentViewport === 'mobile') {
                        initSlider(filterData.sliderElement, swiperConfig, currentBreakpoint);
                    }

                    events.on('stage:viewportChangeAfter', function (args) {
                        const breakpoint = config.breakpoints[args.viewport];

                        initSlider(filterData.sliderElement, swiperConfig, breakpoint);
                    });

                    if (window.toggleDastyabTypography) {
                        $(filterData.sliderElement.querySelector('.builder-product-slider')).addClass('jj-typography');
                    }

                    updateFilterButton(filterData);

                    if (filterData.filterButtonLabel !== "") {
                        $(filterData.sliderElement.querySelector('.slider-button')).html(filterData.filterButtonLabel);
                        $(filterData.sliderElement.querySelector('.slider-button')).attr('href',filterData.filterButtonLink);
                    }

                    // Slide to the selected item
                    const selectedMenuItemIndex = $(filterData.sliderElement.querySelector('.filter-menu-item.selected')).index();
                    const sliderTitle = $(filterData.sliderElement).data('title');
                    if (selectedMenuItemIndex !== -1 && swiperFilters[sliderTitle] !== undefined) {
                        swiperFilters[sliderTitle].slideTo(selectedMenuItemIndex, 0);
                    }

                    // Reenable filter buttons
                    $('.filter-menu-item').css('pointer-events', '');
                }
            });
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

        if(window.toggleDastyabTypography) {
            $($element.querySelector('.builder-product-slider')).addClass('jj-typography');
        }
    };
});
