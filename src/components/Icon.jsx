/* <Icon name="home" /> renders our own CSS-mask icon: <i class="sky-icon sky-icon-home">. Colour = CSS color, size = font-size. */
export default function Icon({ name, className = '', style, ...rest }) {
  return <i className={`sky-icon sky-icon-${name}${className ? ' ' + className : ''}`} aria-hidden="true" style={style} {...rest} />;
}
export { Icon };
