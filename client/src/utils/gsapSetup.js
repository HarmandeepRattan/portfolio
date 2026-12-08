import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { Flip } from 'gsap/Flip';
import { MorphSVGPlugin } from 'gsap/MorphSVGPlugin';

let registered = false;

export function registerGsapPlugins() {
  if (!registered) {
    gsap.registerPlugin(ScrollTrigger, SplitText, Flip, MorphSVGPlugin);
    registered = true;
  }
}

registerGsapPlugins();

export { gsap, ScrollTrigger, SplitText, Flip, MorphSVGPlugin };
