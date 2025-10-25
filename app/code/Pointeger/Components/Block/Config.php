<?php
/**
 * @copyright Copyright (c) 2024 Pointeger, Ltd. (https://pointeger.com/)
 * @author    Pointeger <info@pointeger.com>
 * @license   MIT
 */

declare(strict_types=1);

namespace Pointeger\Components\Block;

use Magento\Framework\View\Element\Template\Context;
use Magento\Framework\App\Config\ScopeConfigInterface;

class Config extends \Magento\Framework\View\Element\Template
{
    /**
     * @var ScopeConfigInterface
     */
    protected $_scopeConfig;

    /**
     * @param Context $context
     * @param ScopeConfigInterface $scopeConfig
     */
    public function __construct(
        Context $context,
        ScopeConfigInterface $scopeConfig,
    ) {
        $this->_scopeConfig = $scopeConfig;
        parent::__construct($context); //
    }

    /**
     * Returns jj typography toggle value
     *
     * @return string
     */
    public function getJomajewelleryTypographyToggle()
    {
        return $this->_scopeConfig->getValue("design_components_configs/general/toggle_jj_typography", \Magento\Store\Model\ScopeInterface::SCOPE_STORE) ?? "0";
    }
}
