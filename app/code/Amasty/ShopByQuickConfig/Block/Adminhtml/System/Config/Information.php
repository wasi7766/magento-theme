<?php

declare(strict_types=1);

/**
 * @author Amasty Team
 * @copyright Copyright (c) Amasty (https://www.amasty.com)
 * @package ILN Quick Config for Magento 2 (System)
 */

namespace Amasty\ShopByQuickConfig\Block\Adminhtml\System\Config;

use Magento\Backend\Block\Context;
use Magento\Backend\Model\Auth\Session;
use Magento\Config\Block\System\Config\Form\Fieldset;
use Magento\Framework\App\ObjectManager;
use Magento\Framework\App\ProductMetadataInterface;
use Magento\Framework\Data\Form\Element\AbstractElement;
use Magento\Framework\DataObjectFactory;
use Magento\Framework\Module\Manager;
use Magento\Framework\View\Helper\Js;

class Information extends Fieldset
{
    /**
     * @var string
     */
    private $userGuide = 'https://amasty.com/docs/doku.php?id=magento_2:layered_navigation_premium';

    /**
     * @var array
     */
    private $enemyExtensions = [];

    /**
     * @var string
     */
    private $content;

    /**
     * @var Manager
     */
    private $moduleManager;

    /**
     * @var ProductMetadataInterface
     */
    private $productMetadata;

    public function __construct(
        Context $context,
        Session $authSession,
        Js $jsHelper,
        array $data = [],
        ?Manager $moduleManager = null, // TODO move to not optional
        ?ProductMetadataInterface $productMetadata = null // TODO move to not optional
    ) {
        parent::__construct($context, $authSession, $jsHelper, $data);
        $this->moduleManager = $moduleManager ?? ObjectManager::getInstance()->get(Manager::class);
        $this->productMetadata = $productMetadata ?? ObjectManager::getInstance()->get(ProductMetadataInterface::class);
    }

    /**
     * Render fieldset html
     *
     * @param AbstractElement $element
     * @return string
     */
    public function render(AbstractElement $element)
    {
        $html = $this->_getHeaderHtml($element);

        $this->setContent(__('Please update Amasty Base module. Re-upload it and replace all the files.'));

        $this->_eventManager->dispatch(
            'amasty_base_add_information_content',
            ['block' => $this]
        );

        $html .= $this->getContent();
        $html .= $this->_getFooterHtml($element);

        $html = str_replace(
            'amasty_information]" type="hidden" value="0"',
            'amasty_information]" type="hidden" value="1"',
            $html
        );
        $html = preg_replace('(onclick=\"Fieldset.toggleCollapse.*?\")', '', $html);

        return $html;
    }

    /**
     * @return string
     */
    public function getUserGuide()
    {
        return $this->userGuide;
    }

    /**
     * @param string $userGuide
     */
    public function setUserGuide($userGuide)
    {
        $this->userGuide = $userGuide;
    }

    /**
     * @return array
     */
    public function getEnemyExtensions()
    {
        return $this->enemyExtensions;
    }

    /**
     * @param array $enemyExtensions
     */
    public function setEnemyExtensions($enemyExtensions)
    {
        $this->enemyExtensions = $enemyExtensions;
    }

    /**
     * @return string
     */
    public function getContent()
    {
        return $this->content;
    }

    /**
     * @param string $content
     */
    public function setContent($content)
    {
        $this->content = $content;
    }

    public function getAdditionalModuleContent()
    {
        $result = [];

        if (!$this->moduleManager->isEnabled('Amasty_Mage245Fix')
            && strpos($this->productMetadata->getVersion(), '2.4.5') !== false
        ) {
            $result[] = [
                'type' => 'message-notice',
                'text' => __('Enable the module-mage-2.4.5-fix module for the extension to function correctly. '
                    . 'Please, run the following command in the SSH: composer require amasty/module-mage-2.4.5-fix')
            ];
        }

        if ($this->moduleManager->isEnabled('Amasty_Mage245Fix')
            && strpos($this->productMetadata->getVersion(), '2.4.5') === false
        ) {
            $result[] = [
                'type' => 'message-notice',
                'text' => __('Considering your current Magento version, please disable the module-mage-2.4.5-fix '
                    . 'module to prevent frontend issues, as it is only compatible with version 2.4.5. '
                    . 'Please, run the following command in the SSH: php bin/magento module:disable Amasty_Mage245Fix')
            ];
        }

        if ($this->moduleManager->isEnabled('Magento_LiveSearch')
            && !$this->moduleManager->isEnabled('Amasty_ShopByLiveSearch')
        ) {
            $result[] = [
                'type' => 'message-notice',
                'text' => __('Enable the module-shop-by-live-search module to activate Live Search and '
                    . 'Improved Layered Navigation integration. Please, run the following command in the SSH: '
                    . 'composer require amasty/module-shop-by-live-search')
            ];
        }

        if ($this->moduleManager->isEnabled('Magento_LiveSearch')
            && !$this->moduleManager->isEnabled('Amasty_ShopbyLivesearchRootCategory')
        ) {
            $result[] = [
                'type' => 'message-notice',
                'text' => __('Enable the module-shopby-livesearch-root-category module to activate Live Search '
                    . 'and Improved Layered Navigation integration. Please, run the following command in the SSH: '
                    . 'composer require amasty/module-shopby-livesearch-root-category')
            ];
        }

        return $result ?: '';
    }
}
