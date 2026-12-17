import { useAppSelector } from "../store/hooks";
import { selectCount } from "../store/selectors";
function Header({ onCartClick }) {
  const count = useAppSelector(selectCount);
  return <header className="site-header">
      <div className="site-header__inner">
        <a className="brand" href="/">
          <span className="brand__mark">◒</span> Northstar <span className="brand__light">Supply</span>
        </a>
        <nav className="site-nav">
          <a href="#shop">Shop</a>
          <a href="#about">About</a>
        </nav>
        <button className="cart-button" onClick={onCartClick}>
          Cart <span className="cart-button__count">{count}</span>
        </button>
      </div>
    </header>;
}
export {
  Header
};
