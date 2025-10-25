<?php
/**
 * @copyright Copyright (c) 2024 Pointeger, Ltd. (https://pointeger.com/)
 * @author    Pointeger <info@pointeger.com>
 * @license   MIT
 */

declare(strict_types=1);

namespace Pointeger\Components\Block\Product;

use Magento\Catalog\Api\CategoryRepositoryInterface;
use Magento\Catalog\Block\Product\Context;
use Magento\Catalog\Model\Product\Visibility;
use Magento\Catalog\Model\ResourceModel\Product\Collection;
use Magento\Catalog\Model\ResourceModel\Product\CollectionFactory;
use Magento\CatalogWidget\Model\Rule;
use Magento\Framework\App\Http\Context as HttpContext;
use Magento\Framework\App\ObjectManager;
use Magento\Framework\Exception\NoSuchEntityException;
use Magento\Framework\Serialize\Serializer\Json;
use Magento\Framework\Url\EncoderInterface;
use Magento\Framework\View\LayoutFactory;
use Magento\Rule\Model\Condition\Combine;
use Magento\Rule\Model\Condition\Sql\Builder as SqlBuilder;
use Magento\Widget\Helper\Conditions;

/**
 * Catalog Products List widget block
 *
 * @SuppressWarnings(PHPMD.CouplingBetweenObjects)
 * @SuppressWarnings(PHPMD.ExcessiveParameterList)
 */
class ProductsList extends \Magento\CatalogWidget\Block\Product\ProductsList
{
    /**
     * @var CategoryRepositoryInterface
     */
    private $categoryRepository;

    public const FILTER_LIMIT = 5;

    /**
     * ProductsList constructor.
     *
     * @param Context $context
     * @param CollectionFactory $productCollectionFactory
     * @param Visibility $catalogProductVisibility
     * @param HttpContext $httpContext
     * @param SqlBuilder $sqlBuilder
     * @param Rule $rule
     * @param Conditions $conditionsHelper
     * @param array $data
     * @param Json|null $json
     * @param LayoutFactory|null $layoutFactory
     * @param EncoderInterface|null $urlEncoder
     * @param CategoryRepositoryInterface|null $categoryRepository
     */
    public function __construct(
        Context $context,
        CollectionFactory $productCollectionFactory,
        Visibility $catalogProductVisibility,
        HttpContext $httpContext,
        SqlBuilder $sqlBuilder,
        Rule $rule,
        Conditions $conditionsHelper,
        array $data = [],
        Json $json = null,
        LayoutFactory $layoutFactory = null,
        EncoderInterface $urlEncoder = null,
        CategoryRepositoryInterface $categoryRepository = null
    ) {
        $this->categoryRepository = $categoryRepository ?? ObjectManager::getInstance()
            ->get(CategoryRepositoryInterface::class);

        parent::__construct(
            $context,
            $productCollectionFactory,
            $catalogProductVisibility,
            $httpContext,
            $sqlBuilder,
            $rule,
            $conditionsHelper,
            $data,
            $json,
            $layoutFactory,
            $urlEncoder,
            $categoryRepository
        );
    }

    /** @var $productCollection Collection */
    private $productCollection = null;

    /**
     * Create product collection
     *
     * @return Collection
     */
    public function createCollection()
    {
        /** @var $collection Collection */
        $collection = $this->productCollectionFactory->create();

        if ($this->getData('store_id') !== null) {
            $collection->setStoreId($this->getData('store_id'));
        }

        $collection->setVisibility($this->catalogProductVisibility->getVisibleInCatalogIds());

        /**
         * Change sorting attribute to entity_id because created_at can be the same for products fastly created
         * one by one and sorting by created_at is indeterministic in this case.
         */
        $collection = $this->_addProductAttributesAndPrices($collection)
            ->addStoreFilter()
            ->addAttributeToSort('entity_id', 'desc')
            ->setPageSize($this->getProductsCount())
            ->setCurPage($this->getRequest()->getParam($this->getData('page_var_name'), 1));

        // If conditions are received, filter product collection based on it
        if ($this->getData('filter_conditions_encoded')) {
            if ($this->getData('sort_order_filter') !== null) {
                $this->setData('sort_order', $this->getData('sort_order_filter'));
            }
            $filterConditions = $this->getFilterConditions();
            $filterConditions->collectValidatedAttributes($collection);
            $this->sqlBuilder->attachConditionToCollection($collection, $filterConditions);

            $collection = $this->applyCategoryFilterFromConditions('filter_conditions_encoded', $collection);
        } else {
            if ($this->getData('sort_order_base') !== null) {
                $this->setData('sort_order', $this->getData('sort_order_base'));
            }

            $conditions = $this->getConditions();
            $conditions->collectValidatedAttributes($collection);
            $this->sqlBuilder->attachConditionToCollection($collection, $conditions);

            $collection = $this->applyCategoryFilterFromConditions('conditions_encoded', $collection);
        }

        /**
         * Prevent retrieval of duplicate records. This may occur when multiselect product attribute matches several allowed values from condition simultaneously
         */
        $collection->distinct(true);

        return $collection;
    }

    /**
     * Return product collection
     *
     * @return Collection
     */
    public function getProductCollection()
    {
        if (!$this->productCollection) {
            $this->productCollection = $this->createCollection();
        }
        return $this->productCollection;
    }

    /**
     * Get filter conditions
     *
     * @return Combine
     */
    protected function getFilterConditions()
    {
        $conditions = $this->getData('filter_conditions_encoded')
            ? $this->getData('filter_conditions_encoded')
            : $this->getData('conditions');

        if ($conditions) {
            $conditions = $this->conditionsHelper->decode($conditions);
        }

        foreach ($conditions as $key => $condition) {
            if (!empty($condition['attribute'])) {
                if (in_array($condition['attribute'], ['special_from_date', 'special_to_date'])) {
                    $conditions[$key]['value'] = date('Y-m-d H:i:s', strtotime($condition['value']));
                }

                if ($condition['attribute'] == 'category_ids') {
                    $conditions[$key] = $this->updateAnchorCategoryConditions($condition);
                }
            }
        }

        $this->rule->loadPost(['conditions' => $conditions]);
        return $this->rule->getConditions();
    }

    /**
     * Update conditions if the category is an anchor category
     *
     * @param array $condition
     * @return array
     */
    private function updateAnchorCategoryConditions(array $condition): array
    {
        if (array_key_exists('value', $condition)) {
            $categoryId = $condition['value'];

            try {
                $category = $this->categoryRepository->get($categoryId, $this->_storeManager->getStore()->getId());
            } catch (NoSuchEntityException $e) {
                return $condition;
            }

            $children = $category->getIsAnchor() ? $category->getChildren(true) : [];
            if ($children) {
                $children = explode(',', $children);
                $condition['operator'] = "()";
                $condition['value'] = array_merge([$categoryId], $children);
            }
        }

        return $condition;
    }

    /**
     * Return product count for slider
     *
     * @return String
     */
    public function getProductsCount()
    {
        return $this->getData('product_count') ?? self::DEFAULT_PRODUCTS_COUNT;
    }

    /**
     * Apply category filter to collection based on encoded conditions
     *
     * @param string $key Key to retrieve encoded conditions from getData
     * @param Collection $collection
     * @return Collection
     */
    private function applyCategoryFilterFromConditions($key, $collection)
    {
        $encodedConditions = $this->getData($key);
        $decodedConditions = $this->conditionsHelper->decode($encodedConditions);

        if (isset($decodedConditions['1--1']['attribute']) && $decodedConditions['1--1']['attribute'] === "category_ids") {
            $category = $this->categoryRepository->get($decodedConditions['1--1']['value']);
            $collection->addCategoryFilter($category);
        }

        return $collection;
    }
}
