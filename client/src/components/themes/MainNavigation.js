import { useContext, useState } from "react";
import { Reorder } from "framer-motion";
import Modal from "./Modal";
import { useTheme } from "../../contexts/ThemeContext";
import { toast } from "react-toastify";
import { useStoreID } from "../../App";
import api, { getErrorMessage } from "../../utils/api";

function MainNavigation() {
  const [edit, setEdit] = useState(false);
  const [x, setX] = useState({});
  const theme = useTheme();

  const { storeID } = useContext(useStoreID);
  const items = theme.theme.nav || [];

  const handleAddItem = (text, link, index) => {
    if (index) {
      saveMenu(items.map((item) => (item.index === index ? { ...item, text, link } : item)));
    } else {
      const newIndex = Math.max(0, ...items.map((item) => item.index)) + 1;
      saveMenu([...items, { index: newIndex, text, link }]);
    }
    setX({});
  };

  // Show the new menu at once, then save it
  const saveMenu = async (nav) => {
    theme.setTheme((prevTheme) => ({ ...prevTheme, nav }));
    try {
      await api.put(`/theme/${storeID}`, { nav });
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };
  return (
    <div>
      <nav
        className="navbar navbar-expand-lg bg-body-tertiary position-relative"
        onMouseEnter={() => setEdit(true)}
        onMouseLeave={() => setEdit(false)}
      >
        <div className="container-fluid position-relative">
          <span className="navbar-brand">
            Menu
          </span>
          <button
            className="navbar-toggler"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#navbarNav"
            aria-controls="navbarNav"
            aria-expanded="false"
            aria-label="Toggle navigation"
          >
            <span className="navbar-toggler-icon"></span>
          </button>
          <div className="collapse navbar-collapse" id="navbarNav">
            <Reorder.Group axis="x" values={items} onReorder={saveMenu} className="navbar-nav">
              {items.map((item) => (
                <Reorder.Item key={item.index} value={item} className="nav-item">
                  <span
                    className="nav-link btn"
                    href={item.link}
                    onClick={(e) => {
                      e.preventDefault();
                      setX({ text: item.text, link: item.link, index: item.index });
                    }}
                    data-bs-toggle="modal"
                    data-bs-target="#exampleModal"
                  >
                    {item.text}
                  </span>
                </Reorder.Item>
              ))}
              {edit && (
                <li className="nav-item">
                  <button type="button" className="nav-link btn" data-bs-toggle="modal" data-bs-target="#exampleModal" onClick={() => setX({})}>
                    + Add item
                  </button>
                </li>
              )}
            </Reorder.Group>
          </div>
        </div>
        <Modal itemEdit={x} handleAddItem={handleAddItem} setX={setX} />
      </nav>
    </div>
  );
}

export default MainNavigation;
