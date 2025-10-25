<?php
/**
 * @copyright Copyright (c) 2023 Pointeger, Ltd. (https://pointeger.com/)
 * @author    Pointeger <info@pointeger.com>
 * @license   MIT
 */

declare(strict_types=1);

namespace Pointeger\Components\Helper;

use Magento\Catalog\Helper\Image;
use Magento\Catalog\Model\Product;
use Magento\Catalog\Pricing\Price\FinalPrice;
use Magento\CatalogWidget\Block\Product\ProductsList;
use Magento\Framework\App\Helper\AbstractHelper;
use Magento\Framework\App\Helper\Context;
use Magento\Framework\Exception\LocalizedException;
use Magento\Framework\Pricing\Render;
use Magento\Wishlist\Helper\Data as WishlistHelper;

class SliderHelper extends AbstractHelper
{
    /**
     * @var Data
     */
    private Data $swatchHelper;

    /**
     * @var Image
     */
    private Image $imageHelper;

    /**
     * @var WishlistHelper
     */
    private WishlistHelper $wishlistHelper;

    /**
     * @param Context $context
     * @param Image $imageHelper
     * @param WishlistHelper $wishlistHelper
     */
    public function __construct(
        Context $context,
        Image $imageHelper,
        WishlistHelper $wishlistHelper
    ) {
        $this->imageHelper = $imageHelper;
        $this->wishlistHelper = $wishlistHelper;
        parent::__construct($context);
    }

    /**
     * @throws LocalizedException
     */
    public function getProductPrice(Product $product, ProductsList $block): string
    {
        /** @var Render $priceRender */
        $priceRender = $block->getLayout()->getBlock('product.price.render.default');

        $price = '';
        if ($priceRender) {
            $price = $priceRender->render(
                FinalPrice::PRICE_CODE,
                $product,
                [
                    'include_container' => true,
                    'display_minimal_price' => true,
                    'zone' => Render::ZONE_ITEM_LIST,
                    'list_category_page' => true
                ]
            );
        }

        return $price;
    }

    /**
     * @param Product $product
     * @return false|string
     */
    public function getSwatchCountContent(Product $product)
    {
        return 0;
//        return $this->swatchHelper->getSwatchCountContent($product);
    }

    /**
     * @param Product $product
     * @return string
     */
    public function getProductImgUrl(Product $product): string
    {
        return $this->imageHelper->init($product, 'category_page_grid')->getUrl();
    }

    /**
     * Return wishlist params
     *
     * @param Product $product
     * @return string
     */
    public function getWishlistParams(Product $product): string
    {
        return $this->wishlistHelper->getAddParams($product);
    }
}
