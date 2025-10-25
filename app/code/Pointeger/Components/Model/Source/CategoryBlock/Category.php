<?php
/**
 * @copyright Copyright (c) 2024 Pointeger, Ltd. (https://pointeger.com/)
 * @author    Pointeger <info@pointeger.com>
 * @license   MIT
 */

declare(strict_types=1);

namespace Pointeger\Components\Model\Source\CategoryBlock;

use Magento\Catalog\Model\Category as CategoryModel;
use Magento\Catalog\Model\ResourceModel\Category\CollectionFactory;
use Magento\Framework\Data\OptionSourceInterface;
use Magento\Store\Model\StoreManagerInterface;

class Category implements OptionSourceInterface
{
    private CollectionFactory $categoryCollectionFactory;
    private StoreManagerInterface $_store;

    /**
     * Category constructor.
     *
     * @param StoreManagerInterface $store
     * @param CollectionFactory $categoryCollectionFactory
     */
    public function __construct(
        StoreManagerInterface $store,
        CollectionFactory $categoryCollectionFactory
    ) {
        $this->_store = $store;
        $this->categoryCollectionFactory = $categoryCollectionFactory;
    }

    /**
     * @inheritDoc
     */
    public function toOptionArray(): array
    {
        $options = [
            CategoryModel::TREE_ROOT_ID => [
                'value' => '#'
            ],
        ];

        foreach ($this->getCategories() as $category) {
            foreach ([$category->getId(), $category->getParentId()] as $categoryId) {
                if (!isset($options[$categoryId])) {
                    // Assign store IDs to a variable
                    $storeIds = $category->getStoreIds();
                    // Get the last store ID
                    $lastStoreId = end($storeIds);

                    if ($lastStoreId !== false) {
                        // Load the store to get the base URL
                        $baseUrl = $this->_store->getStore($lastStoreId)->getBaseUrl();

                        // Parse URL to get path
                        $parsedUrl = parse_url($baseUrl);
                        $path = $parsedUrl['path'] ?? '';

                        // Normalize the path to remove leading and trailing slashes
                        $normalizedPath = trim($path, '/');

                        // Check if there is a store code in the path
                        if (!empty($normalizedPath)) {
                            // Use the store code as part of the category URL
                            $categoryUrl = $normalizedPath . '/' . $category->getUrlPath();
                        } else {
                            // If there's no store code, use the category URL path as is
                            $categoryUrl = $category->getUrlPath();
                        }
                    } else {
                        // Use the category URL path as is if no specific store is associated
                        $categoryUrl = $category->getUrlPath();
                    }

                    $options[$categoryId] = ['value' => $categoryUrl];
                }
            }

            $options[$category->getId()]['label'] = $category->getName();
            $options[$category->getParentId()]['optgroup'][] = &$options[$category->getId()];
        }

        return [
            0 => [
                'label' => 'All Categories',
                'value' => '#',
                'optgroup' => $options[CategoryModel::TREE_ROOT_ID]['optgroup']
            ]
        ];
    }

    /**
     * Get category collection items.
     *
     * @return array
     */
    private function getCategories(): array
    {
        return $this->categoryCollectionFactory->create()
            ->addFieldToSelect('name')
            ->addFieldToSelect('url_path')
            ->addFieldToSelect('parent_id')
            ->addFieldToFilter('is_active', 1)
            ->getItems();
    }
}
