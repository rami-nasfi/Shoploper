import React, { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import useLoad from "../../hooks/useLoad";
import { useStore } from "../../layout/StoreLayout";
import ActionButton from "../../ui/ActionButton";
import Field from "../../ui/Field";
import Loading from "../../ui/Loading";
import PageHead from "../../ui/PageHead";
import ThemePicture from "../../ui/ThemePicture";
import api from "../../utils/api";
import { THEMES } from "../../utils/themes";
import MenuEditor from "./MenuEditor";

const COLORS = ["#de2c1b", "#7a1f3d", "#b5532c", "#a37a2c", "#0b6b45", "#0e7c86", "#1d2a6d", "#5b3fa0", "#16130c", "#35e0c2"];
const SHOWN = { benefits: "Benefits", reviews: "Customer reviews", faq: "Questions and answers", orderBar: "Order button that follows on phones" };

function Design() {
  const { store } = useStore();
  const theme = useLoad(`/theme/${store._id}`);
  const products = useLoad("/product", { storeID: store._id, status: "Active", perPage: 100 });
  const categories = useLoad(`/category/select/${store._id}`);

  if (!theme.data || !products.data || !categories.data) return <Loading error={theme.error || products.error || categories.error} />;
  return <Editor saved={theme.data} setSaved={theme.setData} products={products.data.products} categories={categories.data.categories} />;
}

function Editor({ saved, setSaved, products, categories }) {
  const { store, base } = useStore();
  const [design, setDesign] = useState(saved);
  const [seeing, setSeeing] = useState(false);
  const set = (change) => setDesign({ ...design, ...change });
  const isChanged = JSON.stringify(design) !== JSON.stringify(saved);

  const chooseTheme = (style) => {
    // A color that the merchant chose himself stays, the color of the old theme does not
    const isDefault = Object.values(THEMES).some(({ accent }) => accent === design.accent);
    set({ style, accent: isDefault ? THEMES[style].accent : design.accent });
  };

  const publish = async () => {
    const { data } = await api.put(`/theme/${store._id}`, design);
    setSaved(data);
    setDesign(data);
    toast.success("Your customers see it now");
  };
  // The logo is a file, so it is saved at once
  const changeLogo = async (file) => {
    const form = new FormData();
    if (file) form.append("logo", file);
    const { data } = await api.put(`/theme/${store._id}/logo`, form);
    setSaved({ ...saved, logo: data.logo });
    setDesign({ ...design, logo: data.logo });
  };

  return (
    <>
      <PageHead title="Design" text="Change your store and see it here. Customers see nothing until you publish." />
      <div className="editor" data-seeing={seeing}>
        <div className="edbar">
          <p role="status">
            {isChanged ? (
              <>
                <b>Not published yet.</b> Customers do not see these changes.
              </>
            ) : (
              <b>Everything is published.</b>
            )}
          </p>
          <div className="row">
            <button type="button" className="btn quiet" disabled={!isChanged} onClick={() => setDesign(saved)}>
              Cancel changes
            </button>
            {isChanged && (
              <ActionButton className="btn primary" onClick={publish}>
                Publish
              </ActionButton>
            )}
          </div>
        </div>
        <div className="tabs edswitch">
          <button type="button" aria-pressed={!seeing} onClick={() => setSeeing(false)}>
            Edit
          </button>
          <button type="button" aria-pressed={seeing} onClick={() => setSeeing(true)}>
            See the result
          </button>
        </div>

        <div className="edcols">
          <div className="edpanel">
            <Group title="Theme" text={THEMES[design.style].label} open>
              <div className="themes">
                {Object.entries(THEMES).map(([name, { label, text }]) => (
                  <label className="theme" key={name}>
                    <input type="radio" name="theme" checked={design.style === name} onChange={() => chooseTheme(name)} />
                    <ThemePicture name={name} />
                    <div>
                      <strong>{label}</strong>
                      <p>{text}</p>
                    </div>
                  </label>
                ))}
              </div>
            </Group>

            <Group title="Logo and top of page" text="Logo, position, top message">
              <div className="field">
                <span>Logo</span>
                {design.logo && <img className="pic" src={design.logo} alt="Your logo" />}
                <LogoInput onChange={changeLogo} />
                <small>A PNG without background looks best. It is saved at once.</small>
                {design.logo && (
                  <div>
                    <ActionButton className="link" onClick={() => changeLogo(null)}>
                      Remove the logo
                    </ActionButton>
                  </div>
                )}
              </div>
              <Choice label="Logo position" value={design.logoPlace} options={{ left: "Left", center: "Center" }} onChange={(logoPlace) => set({ logoPlace })} />
              <Check label="Keep the top bar visible when scrolling" checked={design.stickyTop} onChange={(stickyTop) => set({ stickyTop })} />
              <Field
                label="Message above the logo"
                hint="For example: delivery in 24 hours. Leave empty to hide it."
                maxLength={120}
                value={design.announcement}
                onChange={(announcement) => set({ announcement })}
              />
            </Group>

            <Group title="Menu" text={design.nav.length ? `${design.nav.length} links` : "Your categories"}>
              <MenuEditor nav={design.nav} onChange={(nav) => set({ nav })} products={products} categories={categories} />
            </Group>

            <Group title="Home page" text={design.homeProductID ? "One product" : "All my products"}>
              <Choice
                label="What visitors see first"
                value={design.homeProductID ? "one" : "all"}
                options={{ all: "All my products", one: "One product" }}
                onChange={(value) => set({ homeProductID: value === "one" ? products[0]?._id || null : null })}
              />
              {design.homeProductID && (
                <Field
                  label="Product"
                  hint="Best when you sell one main product. Visitors can order right away."
                  as="select"
                  value={design.homeProductID}
                  onChange={(homeProductID) => set({ homeProductID })}
                >
                  {products.map(({ _id, name }) => (
                    <option key={_id} value={_id}>
                      {name}
                    </option>
                  ))}
                </Field>
              )}
            </Group>

            <Group title="Colors and buttons" text={design.accent}>
              <div className="field" role="group" aria-label="Color">
                <span>Color of the buttons</span>
                <div className="pals">
                  {COLORS.map((color) => (
                    <button
                      key={color}
                      type="button"
                      aria-label={color}
                      aria-pressed={design.accent === color}
                      style={{ background: color }}
                      onClick={() => set({ accent: color })}
                    />
                  ))}
                </div>
              </div>
              <Field label="My color" type="color" value={design.accent} onChange={(accent) => set({ accent })} />
              <Choice label="Top bar" value={design.topBar} options={{ theme: "Theme", soft: "Soft", color: "Colored" }} onChange={(topBar) => set({ topBar })} />
              <Choice
                label="Button shape"
                value={design.shape}
                options={{ theme: "Theme", square: "Square", round: "Rounded", pill: "Pill" }}
                onChange={(shape) => set({ shape })}
              />
            </Group>

            <Group title="Footer" text="Social networks, email, phone, address">
              <p className="hint">Shown at the bottom of every page. Lines you leave empty stay hidden.</p>
              {["facebook", "instagram", "tiktok"].map((name) => (
                <Field
                  key={name}
                  label={{ facebook: "Facebook", instagram: "Instagram", tiktok: "TikTok" }[name]}
                  maxLength={200}
                  placeholder="@myshop or link"
                  value={design.footer[name]}
                  onChange={(value) => set({ footer: { ...design.footer, [name]: value } })}
                />
              ))}
              <Field label="Email" type="email" maxLength={120} value={design.footer.email} onChange={(email) => set({ footer: { ...design.footer, email } })} />
              <Field label="Phone" type="tel" maxLength={30} value={design.footer.phone} onChange={(phone) => set({ footer: { ...design.footer, phone } })} />
              <Field label="Address" as="textarea" maxLength={200} value={design.footer.address} onChange={(address) => set({ footer: { ...design.footer, address } })} />
              <p className="hint">
                Your WhatsApp number shows too. Change it in <Link to={`${base}/settings`}>Settings</Link>.
              </p>
            </Group>

            <Group title="Product page" text="Choose what shows">
              {Object.entries(SHOWN).map(([name, label]) => (
                <Check key={name} label={label} checked={design.show[name]} onChange={(value) => set({ show: { ...design.show, [name]: value } })} />
              ))}
              <p className="hint">
                The texts and photos are edited in <Link to={`${base}/products`}>Products</Link>.
              </p>
            </Group>
          </div>
          <Preview design={design} product={products[0]} />
        </div>
      </div>
    </>
  );
}

// The real shop in a frame. The changes are sent to it, so nothing has to be saved first.
function Preview({ design, product }) {
  const { store } = useStore();
  const frame = useRef(null);
  const [page, setPage] = useState("");
  const [screen, setScreen] = useState("phone");
  const address = `/store/${store.name}`;

  const send = useCallback(() => {
    frame.current?.contentWindow.postMessage({ type: "design", design }, window.location.origin);
  }, [design]);

  useEffect(() => {
    send();
    // The shop says when it is ready, for example after the other page is chosen
    const receive = ({ origin, data }) => origin === window.location.origin && data?.type === "shop-ready" && send();
    window.addEventListener("message", receive);
    return () => window.removeEventListener("message", receive);
  }, [send]);

  return (
    <div className="edview">
      <div className="row between">
        <Choice label="Page" hideLabel value={page} options={{ "": "Home", ...(product && { [`/product/${product._id}`]: "Product" }) }} onChange={setPage} />
        <Choice label="Screen" hideLabel value={screen} options={{ phone: "Phone", computer: "Computer" }} onChange={setScreen} />
        <a className="link" href={address} target="_blank" rel="noreferrer">
          Open full size
        </a>
      </div>
      <div className="edframe" data-screen={screen}>
        <iframe ref={frame} title="Preview of your store" src={address + page} />
      </div>
    </div>
  );
}

const Group = ({ title, text, open, children }) => (
  <details className="edgroup" open={open}>
    <summary>
      <strong>{title}</strong>
      <small>{text}</small>
    </summary>
    <div className="stack">{children}</div>
  </details>
);

const Choice = ({ label, hideLabel, value, options, onChange }) => (
  <div className="field" role="group" aria-label={label}>
    {!hideLabel && <span>{label}</span>}
    <div className="seg">
      {Object.entries(options).map(([name, text]) => (
        <button key={name} type="button" aria-pressed={value === name} onClick={() => onChange(name)}>
          {text}
        </button>
      ))}
    </div>
  </div>
);

const Check = ({ label, checked, onChange }) => (
  <label className="check">
    <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
    {label}
  </label>
);

function LogoInput({ onChange }) {
  const [busy, setBusy] = useState(false);
  const change = async (e) => {
    const [file] = e.target.files;
    e.target.value = "";
    if (!file) return;
    setBusy(true);
    try {
      await onChange(file);
    } catch (error) {
      toast.error("The logo was not saved, please try again");
    } finally {
      setBusy(false);
    }
  };
  return <input type="file" accept="image/*" aria-label="Logo" disabled={busy} onChange={change} />;
}

export default Design;
