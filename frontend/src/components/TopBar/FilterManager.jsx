import { useState } from 'react';
import { useWorkspace } from '../../state/WorkspaceContext.jsx';
import { FILTER_FIELDS } from '../../data/mockData.js';
import Popover from '../shared/Popover.jsx';
import { ChevronDownIcon, CloseIcon, FilterIcon } from '../shared/icons.jsx';

export default function FilterManager() {
  const { state, dispatch } = useWorkspace();
  const open = state.openMenu === 'filterManager';
  const [addingField, setAddingField] = useState(null);
  const [addingValue, setAddingValue] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editingValue, setEditingValue] = useState('');

  function closeAndReset() {
    dispatch({ type: 'SET_OPEN_MENU', menu: null });
    setAddingField(null);
    setAddingValue('');
    setEditingId(null);
  }

  function startAdd(fieldId) {
    const field = FILTER_FIELDS.find((f) => f.id === fieldId);
    setAddingField(fieldId);
    setAddingValue(field?.options?.[0] || '');
  }

  function applyAdd() {
    const field = FILTER_FIELDS.find((f) => f.id === addingField);
    if (!field || !addingValue) return;
    dispatch({ type: 'ADD_FILTER', fieldId: field.id, fieldLabel: field.label, value: addingValue });
    setAddingField(null);
    setAddingValue('');
  }

  function applyEdit(filterId) {
    dispatch({ type: 'EDIT_FILTER', id: filterId, value: editingValue });
    setEditingId(null);
  }

  const count = state.activeFilters.length;

  return (
    <div className="fi-topbar__control">
      <button
        type="button"
        className="fi-compact-btn"
        onClick={() => dispatch({ type: 'SET_OPEN_MENU', menu: open ? null : 'filterManager' })}
        aria-haspopup="dialog"
        aria-expanded={open}
      >
        <FilterIcon width={14} height={14} />
        Filters{count > 0 ? ` ${count}` : ''}
        <ChevronDownIcon width={13} height={13} />
      </button>
      <Popover open={open} onClose={closeAndReset} align="right" width={340}>
        <div className="fi-popover__header">
          Filters
          {count > 0 ? (
            <button type="button" className="fi-link-btn" onClick={() => dispatch({ type: 'CLEAR_FILTERS' })}>
              Clear all
            </button>
          ) : null}
        </div>

        {count === 0 ? <p className="fi-popover__footnote">No filters applied yet.</p> : null}

        <ul className="fi-filter-list">
          {state.activeFilters.map((filter) => (
            <li key={filter.id} className="fi-filter-list__item">
              {editingId === filter.id ? (
                <div className="fi-filter-edit">
                  <span className="fi-filter-edit__label">{filter.fieldLabel}</span>
                  <select
                    value={editingValue}
                    onChange={(event) => setEditingValue(event.target.value)}
                    aria-label={`Edit value for ${filter.fieldLabel}`}
                  >
                    {(FILTER_FIELDS.find((f) => f.id === filter.fieldId)?.options || []).map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                  <button type="button" className="fi-link-btn" onClick={() => applyEdit(filter.id)}>
                    Save
                  </button>
                </div>
              ) : (
                <>
                  <span>
                    <strong>{filter.fieldLabel}:</strong> {filter.value}
                  </span>
                  <span className="fi-filter-list__actions">
                    <button
                      type="button"
                      className="fi-link-btn"
                      onClick={() => {
                        setEditingId(filter.id);
                        setEditingValue(filter.value);
                      }}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="fi-icon-btn fi-icon-btn--sm"
                      aria-label={`Remove filter ${filter.fieldLabel}`}
                      onClick={() => dispatch({ type: 'REMOVE_FILTER', id: filter.id })}
                    >
                      <CloseIcon width={13} height={13} />
                    </button>
                  </span>
                </>
              )}
            </li>
          ))}
        </ul>

        <div className="fi-filter-add">
          {addingField ? (
            <div className="fi-filter-edit">
              <select value={addingValue} onChange={(event) => setAddingValue(event.target.value)}>
                {(FILTER_FIELDS.find((f) => f.id === addingField)?.options || []).map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
              <button type="button" className="fi-btn fi-btn--primary fi-btn--sm" onClick={applyAdd}>
                Apply
              </button>
            </div>
          ) : (
            <select
              className="fi-filter-add__select"
              value=""
              onChange={(event) => startAdd(event.target.value)}
              aria-label="Add filter"
            >
              <option value="" disabled>
                + Add filter
              </option>
              {FILTER_FIELDS.map((field) => (
                <option key={field.id} value={field.id}>
                  {field.label}
                </option>
              ))}
            </select>
          )}
        </div>
      </Popover>
    </div>
  );
}
