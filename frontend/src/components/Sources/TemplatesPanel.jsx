import { useMemo, useState } from 'react';
import { TEMPLATE_CATEGORIES, templatesForCategory } from '../../data/templateCatalog.js';
import TemplateCard from './TemplateCard.jsx';
import { CaretDown, CaretRight, MagnifyingGlass } from '@phosphor-icons/react';

export default function TemplatesPanel() {
  const [query, setQuery] = useState('');
  const [openCategory, setOpenCategory] = useState(null);

  const normalized = query.trim().toLowerCase();
  const categoryRows = useMemo(
    () =>
      TEMPLATE_CATEGORIES.map((category) => ({
        ...category,
        templates: templatesForCategory(category.id).filter((template) =>
          normalized ? `${template.name} ${template.goal}`.toLowerCase().includes(normalized) : true
        ),
      })).filter((category) => category.templates.length > 0),
    [normalized]
  );

  function toggleCategory(id) {
    setOpenCategory((current) => current === id ? null : id);
  }

  return (
    <div className="fi-templates-panel">
      <div className="fi-templates-panel__header">
        <div>
          <strong>Business workflow templates</strong>
          <p className="fi-muted">Use a repeatable finance workflow when natural-language intent is not the best starting point. Statements such as P&amp;L remain outputs, not templates.</p>
        </div>
        <div className="fi-template-search">
          <MagnifyingGlass size={14} />
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search templates" />
        </div>
      </div>

      <div className="fi-template-categories">
        {categoryRows.map((category) => {
          const open = normalized ? true : openCategory === category.id;
          return (
            <section className="fi-template-category" key={category.id}>
              <button type="button" className="fi-template-category__head" onClick={() => toggleCategory(category.id)} aria-expanded={open}>
                <span className="fi-template-category__chevron">
                  {open ? <CaretDown size={14} /> : <CaretRight size={14} />}
                </span>
                <span className="fi-template-category__copy">
                  <strong>{category.label}</strong>
                  <small>{category.description}</small>
                </span>
                <span className="fi-template-category__count">{category.templates.length}</span>
              </button>
              {open ? (
                <div className="fi-template-category__body">
                  {category.templates.map((template) => (
                    <TemplateCard key={template.id} template={template} />
                  ))}
                </div>
              ) : null}
            </section>
          );
        })}
      </div>
    </div>
  );
}
