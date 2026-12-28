import React from "react";
import { Reorder, useDragControls } from "framer-motion";
import Field from "../../ui/Field";

// The links of the shop menu. They can be dragged, or moved with the arrows.
function MenuEditor({ nav, onChange, products, categories }) {
  const update = (index, change) => onChange(nav.map((item) => (item.index === index ? { ...item, ...change } : item)));
  const move = (from, to) => {
    const next = [...nav];
    next.splice(to, 0, ...next.splice(from, 1));
    onChange(next);
  };
  const add = () => onChange([...nav, { index: Math.max(0, ...nav.map(({ index }) => index)) + 1, text: "Home", link: "/" }]);

  // The name of the category or the product is written for the merchant
  const changeLink = (item, link) => {
    const names = { "/": "Home", products: "Products", whatsapp: "WhatsApp", policy: "Returns" };
    const [, id] = link.split("/");
    const target = [...categories, ...products].find(({ _id }) => _id === id);
    update(item.index, { link, text: (names[link] || target?.name || item.text).slice(0, 30) });
  };

  return (
    <>
      {nav.length === 0 && <p className="hint">Without links, the menu shows your categories.</p>}
      <Reorder.Group as="ol" axis="y" className="menued" values={nav} onReorder={onChange}>
        {nav.map((item, position) => (
          <MenuItem key={item.index} item={item}>
            <Field label="Where it goes" as="select" value={item.link} onChange={(link) => changeLink(item, link)}>
              {item.link === "#" && <option value="#">Nowhere, choose a page</option>}
              <option value="/">Home page</option>
              <option value="products">All my products</option>
              <option value="whatsapp">WhatsApp</option>
              <option value="policy">Returns and legal</option>
              <optgroup label="One category">
                {categories.map(({ _id, name }) => (
                  <option key={_id} value={`category/${_id}`}>
                    {name}
                  </option>
                ))}
              </optgroup>
              <optgroup label="One product">
                {products.map(({ _id, name }) => (
                  <option key={_id} value={`product/${_id}`}>
                    {name}
                  </option>
                ))}
              </optgroup>
            </Field>
            <Field label="Name shown" maxLength={30} value={item.text} onChange={(text) => update(item.index, { text })} />
            <div className="row">
              <button type="button" className="btn quiet icon" aria-label={`Move ${item.text} up`} disabled={position === 0} onClick={() => move(position, position - 1)}>
                ↑
              </button>
              <button
                type="button"
                className="btn quiet icon"
                aria-label={`Move ${item.text} down`}
                disabled={position === nav.length - 1}
                onClick={() => move(position, position + 1)}
              >
                ↓
              </button>
              <button type="button" className="btn danger" onClick={() => onChange(nav.filter(({ index }) => index !== item.index))}>
                Remove
              </button>
            </div>
          </MenuItem>
        ))}
      </Reorder.Group>
      <button type="button" className="btn quiet" onClick={add}>
        Add a link
      </button>
    </>
  );
}

// Only the handle starts the drag, so that the text fields can still be selected
function MenuItem({ item, children }) {
  const controls = useDragControls();
  return (
    <Reorder.Item value={item} dragListener={false} dragControls={controls}>
      <span className="grip hint" aria-hidden="true" onPointerDown={(e) => controls.start(e)}>
        ⠿ Drag to move
      </span>
      {children}
    </Reorder.Item>
  );
}

export default MenuEditor;
