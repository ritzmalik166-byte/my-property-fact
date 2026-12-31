'use client';

import { useMemo, useState } from 'react';
import {
  Briefcase,
  Building2,
  Coffee,
  Home,
  ShoppingBag,
  Store,
  Utensils,
  X,
} from 'lucide-react';
import MpfRangeSlider from '../MpfRangeSlider';

const CONFIG_ICON_MAP = {
  office: Briefcase,
  offices: Briefcase,
  shops: Store,
  shop: Store,
  'sco plots': Building2,
  'sco-plots': Building2,
  showroom: ShoppingBag,
  'food court': Utensils,
  'food-court': Utensils,
  kiosk: Coffee,
  restaurant: Utensils,
};

function renderConfigIcon(label) {
  const key = String(label || '').trim().toLowerCase();
  const Icon = CONFIG_ICON_MAP[key];
  if (!Icon) return null;
  return <Icon size={13} strokeWidth={2} aria-hidden="true" />;
}

function SearchableChecklist({
  title,
  countSuffix,
  placeholder,
  options = [],
  selected = [],
  onToggle,
}) {
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter((opt) =>
      String(opt.label || opt.value || '').toLowerCase().includes(q)
    );
  }, [options, query]);

  return (
    <div className="mpf-filter-sec">
      <div className="mpf-filter-sec__head">
        <div className="mpf-filter-sec__title-wrap">
          <span className="mpf-filter-sec__pill" aria-hidden="true" />
          <h3 className="mpf-filter-sec__title">{title}</h3>
        </div>
        <span className="mpf-filter-sec__hint">
          {options.length} {countSuffix}
        </span>
      </div>

      {options.length > 5 ? (
        <div className="mpf-checklist-search">
          <img
            src="/figma-implementation/assets/pages/search-sm-icon.svg"
            alt=""
            width={14}
            height={14}
            className="mpf-checklist-search__icon"
          />
          <input
            type="text"
            className="mpf-checklist-search__input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={placeholder}
            aria-label={placeholder}
          />
        </div>
      ) : null}

      <div className="mpf-filter-checklist">
        {filtered.length === 0 ? (
          <div style={{ padding: '10px 6px', fontSize: 12, color: 'var(--mpf-slate-500)' }}>
            No matches found
          </div>
        ) : (
          filtered.map((opt) => {
            const checked = selected.includes(opt.value);
            return (
              <label key={opt.value} className="mpf-checklist-row">
                <span className="mpf-checklist-row__left">
                  <input
                    type="checkbox"
                    className="mpf-checklist-row__checkbox"
                    checked={checked}
                    onChange={() => onToggle?.(opt.value)}
                  />
                  <span className="mpf-checklist-row__label">{opt.label}</span>
                </span>
                <span className="mpf-checklist-row__count">{opt.count}</span>
              </label>
            );
          })
        )}
      </div>
    </div>
  );
}

export function MpfFilterSidebarContent({
  mode = 'projects',
  totalMatches = 0,
  matchSuffix = 'matches',
  filters,
  onClearAll,
  onSetMaxBudgetLakhs,
  onToggleBudgetPreset,
  onToggleConfig,
  onToggleCity,
  onToggleLocality,
  onTogglePropertyType,
  onToggleBuilder,
  budgetPresets = [],
  configOptions = [],
  cityOptions = [],
  localityOptions = [],
  propertyTypeOptions = [],
  builderOptions = [],
  onApply,
  isDrawer = false,
  onCloseDrawer,
}) {
  const maxSlider = mode === 'city' ? 150 : 600;
  const minSlider = mode === 'city' ? 15 : 25;
  const currentMax = filters.maxBudgetLakhs ?? maxSlider;
  const isAnyBudget = currentMax >= maxSlider && filters.budgets.length === 0;

  const formatBudgetLabel = (lakhs) => {
    if (lakhs >= maxSlider) return 'Any Budget';
    if (lakhs < 100) return `₹${lakhs} Lakh`;
    const cr = (lakhs / 100).toFixed(2).replace(/\.?0+$/, '');
    return `₹${cr} Crore`;
  };

  return (
    <>
      <div className="mpf-filter-sidebar__head">
        <div className="mpf-filter-sidebar__head-left">
          <div className="mpf-filter-sidebar__icon-box">
            <img
              src="/figma-implementation/assets/pages/filter-icon.svg"
              alt=""
              width={16}
              height={16}
            />
          </div>
          <div>
            <h2 className="mpf-filter-sidebar__title">Filter Projects</h2>
            <div className="mpf-filter-sidebar__matches">
              {totalMatches} {matchSuffix}
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <button
            type="button"
            className="mpf-filter-sidebar__clear"
            onClick={onClearAll}
          >
            Clear All
          </button>
          {isDrawer ? (
            <button
              type="button"
              className="mpf-drawer-close-btn"
              aria-label="Close filters"
              onClick={onCloseDrawer}
            >
              <X size={16} />
            </button>
          ) : null}
        </div>
      </div>

      <div className="mpf-filter-sidebar__body">
        {/* 1. Budget Section */}
        <div className="mpf-filter-sec">
          <div className="mpf-filter-sec__head">
            <div className="mpf-filter-sec__title-wrap">
              <span className="mpf-filter-sec__pill" aria-hidden="true" />
              <h3 className="mpf-filter-sec__title">BUDGET</h3>
            </div>
            <span className="mpf-filter-sec__hint">
              {isAnyBudget ? 'Any Budget' : `Up to ${formatBudgetLabel(currentMax)}`}
            </span>
          </div>

          <div>
            <MpfRangeSlider
              variant="budget"
              thumbSize={18}
              min={minSlider}
              max={maxSlider}
              step={mode === 'city' ? 5 : 25}
              value={currentMax}
              ariaLabel="Maximum budget"
              formatTooltip={formatBudgetLabel}
              onChange={(val) => {
                onSetMaxBudgetLakhs?.(val >= maxSlider ? null : val);
              }}
            />
            <div className="mpf-budget-scale">
              <span>{mode === 'city' ? '₹ 15L' : '₹ 25L'}</span>
              <span>{mode === 'city' ? '₹ 75L' : '₹ 3 Cr'}</span>
              <span>{mode === 'city' ? '₹ 1.5 Cr+' : '₹ 6 Cr+'}</span>
            </div>
          </div>

          <div className="mpf-budget-presets">
            {budgetPresets.map((preset) => {
              const active = filters.budgets.includes(preset.value);
              return (
                <button
                  key={preset.value}
                  type="button"
                  className={`mpf-budget-tile ${preset.wide ? 'mpf-budget-tile--wide' : ''} ${
                    active ? 'is-active' : ''
                  }`}
                  onClick={() => onToggleBudgetPreset?.(preset.value)}
                >
                  <span>{preset.label}</span>
                  {preset.tag ? (
                    <span className="mpf-budget-tile__tag">{preset.tag}</span>
                  ) : null}
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. Configurations Section */}
        {configOptions.length > 0 ? (
          <div className="mpf-filter-sec">
            <div className="mpf-filter-sec__head">
              <div className="mpf-filter-sec__title-wrap">
                <span className="mpf-filter-sec__pill" aria-hidden="true" />
                <h3 className="mpf-filter-sec__title">CONFIGURATIONS</h3>
              </div>
              <span className="mpf-filter-sec__hint">Multi-select</span>
            </div>

            <div className="mpf-config-chips">
              {configOptions.map((cfg) => {
                const active = filters.configurations.includes(cfg.value);
                return (
                  <button
                    key={cfg.value}
                    type="button"
                    className={`mpf-config-chip ${active ? 'is-active' : ''}`}
                    onClick={() => onToggleConfig?.(cfg.value)}
                  >
                    {renderConfigIcon(cfg.label)}
                    <span>{cfg.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ) : null}

        {/* 3. City Mode Localities OR Projects Mode Cities */}
        {mode === 'city' && localityOptions.length > 0 ? (
          <SearchableChecklist
            title="LOCALITIES"
            countSuffix="Areas"
            placeholder="Search locality..."
            options={localityOptions}
            selected={filters.localities}
            onToggle={onToggleLocality}
          />
        ) : null}

        {mode !== 'city' && cityOptions.length > 0 ? (
          <SearchableChecklist
            title="CITIES"
            countSuffix="Hubs"
            placeholder="Search city..."
            options={cityOptions}
            selected={filters.cities}
            onToggle={onToggleCity}
          />
        ) : null}

        {/* 4. Property Type (on City & All-Projects / Builder pages) */}
        {propertyTypeOptions.length > 0 ? (
          <div className="mpf-filter-sec">
            <div className="mpf-filter-sec__head">
              <div className="mpf-filter-sec__title-wrap">
                <span className="mpf-filter-sec__pill" aria-hidden="true" />
                <h3 className="mpf-filter-sec__title">PROPERTY TYPE</h3>
              </div>
              <span className="mpf-filter-sec__hint">Multi-select</span>
            </div>

            <div className="mpf-filter-checklist" style={{ maxHeight: 160 }}>
              {propertyTypeOptions.map((opt) => {
                const checked = filters.propertyTypes.includes(opt.value);
                return (
                  <label key={opt.value} className="mpf-checklist-row">
                    <span className="mpf-checklist-row__left">
                      <input
                        type="checkbox"
                        className="mpf-checklist-row__checkbox"
                        checked={checked}
                        onChange={() => onTogglePropertyType?.(opt.value)}
                      />
                      <span className="mpf-checklist-row__label">{opt.label}</span>
                    </span>
                    <span className="mpf-checklist-row__count">{opt.count}</span>
                  </label>
                );
              })}
            </div>
          </div>
        ) : null}

        {/* 5. Builders (on City page, matching Figma 1931:17547) */}
        {mode === 'city' && builderOptions.length > 0 ? (
          <SearchableChecklist
            title="BUILDERS"
            countSuffix="Builders"
            placeholder="Search builder..."
            options={builderOptions}
            selected={filters.builders}
            onToggle={onToggleBuilder}
          />
        ) : null}
      </div>

      <div className="mpf-filter-sidebar__footer">
        <button
          type="button"
          className="mpf-filter-apply-btn"
          onClick={onApply}
        >
          Show {totalMatches} {totalMatches === 1 ? 'Project' : 'Projects'}
        </button>
      </div>
    </>
  );
}
