import { RevenueOverview } from './screens/RevenueOverview';
import { States } from './States';

// The page says what to show: <html data-theme="light"> for the light theme, data-demo="states" for
// the loading, empty and error states. index.html is the dark revenue screen.
const { theme: asked, demo } = document.documentElement.dataset;
const theme = asked === 'light' ? 'light' : 'dark';

export function App() {
  return demo === 'states' ? <States theme={theme} /> : <RevenueOverview theme={theme} />;
}
