<?php
/**
 * @copyright Copyright (c) 2024 Pointeger, Ltd. (https://pointeger.com/)
 * @author    Pointeger <info@pointeger.com>
 * @license   MIT
 */

declare(strict_types=1);

namespace Pointeger\Components\Controller\Widget;

use Magento\Framework\App\Action\HttpPostActionInterface;
use Magento\Framework\App\RequestInterface;
use Magento\Framework\Controller\Result\JsonFactory;
use Magento\Framework\View\Result\PageFactory;

class Slider implements HttpPostActionInterface
{
    /** @var $resultPageFactory PageFactory */
    protected $resultPageFactory;

    /** @var $jsonFactory JsonFactory */
    protected $jsonFactory;

    /** @var RequestInterface */
    protected $request;

    public const PARAM_CONDITIONS_ENCODED = 'conditions_encoded';
    public const PARAM_FILTER_CONDITIONS_ENCODED = 'filter_conditions_encoded';
    public const PARAM_PRODUCT_COUNT = 'product_count';
    public const PARAM_SORT_ORDER_BASE = 'sort_order_base';
    public const PARAM_SORT_ORDER_FILTER = 'sort_order_filter';

    /**
     * Slider constructor.
     *
     * @param PageFactory $resultPageFactory
     * @param JsonFactory $jsonFactory
     * @param RequestInterface $request
     */
    public function __construct(
        PageFactory $resultPageFactory,
        JsonFactory $jsonFactory,
        RequestInterface $request
    ) {
        $this->resultPageFactory = $resultPageFactory;
        $this->jsonFactory = $jsonFactory;
        $this->request = $request;
    }

    /**
     * Return template html
     *
     * @return \Magento\Framework\Controller\Result\Json
     */
    public function execute()
    {
        $conditionsEncoded = $this->request->getParam(self::PARAM_CONDITIONS_ENCODED);
        $filterConditionsEncoded = $this->request->getParam(self::PARAM_FILTER_CONDITIONS_ENCODED);
        $productCount = $this->request->getParam(self::PARAM_PRODUCT_COUNT);
        $sortOrderBase = $this->request->getParam(self::PARAM_SORT_ORDER_BASE);
        $sortOrderFilter = $this->request->getParam(self::PARAM_SORT_ORDER_FILTER);

        $result = $this->resultPageFactory->create();

        $html = $result->getLayout()
            ->createBlock(\Pointeger\Components\Block\Product\ProductsList::class)
            ->setData(
                [
                    'store_id' => $this->request->getParam('store'),
                    'conditions_encoded' => $conditionsEncoded,
                    'filter_conditions_encoded' => $filterConditionsEncoded,
                    'product_count' => $productCount,
                    'sort_order_base' => $sortOrderBase,
                    'sort_order_filter' => $sortOrderFilter
                ]
            )
            ->setTemplate('Pointeger_Components::catalog/product/widget/content/slider.phtml')
            ->toHtml();

        $resultJson = $this->jsonFactory->create();
        return $resultJson->setData(['html' => $html]);
    }
}
