/* Rocco site analytics (PostHog EU, same project as the app, cookieless).
 * Sends only: $pageview, $pageleave, site_* events (site_app_store_click) and quiz_* events (quiz page: score, tier, who lives with you, what would help; never single answers). Every event carries source: 'web'.
 * No cookies, no localStorage, no autocapture, no session recording, no person profiles.
 * The project key is a public ingest key (never put a personal API key here).
 * cookieless_mode 'always' also needs "cookieless server hash mode" enabled in the PostHog project settings. */
(function () {
  'use strict';
  var KEY = 'phc_CSgBGm8e6G2tkbvEvxHbiykm3DW95dP9MQUe27Avse3t';
  var HOST = 'https://eu.i.posthog.com';

  var nav = window.navigator || {};
  if (nav.doNotTrack === '1' || window.doNotTrack === '1' || nav.globalPrivacyControl === true) return;
  /* count only the live site: local previews (localhost, file://) must not add visitors */
  if (window.location.hostname !== 'rocco.keremkaya.dev') return;

  /* official PostHog loader snippet */
      !function(t,e){var o,n,p,r;e.__SV||(window.posthog=e,e._i=[],e.init=function(i,s,a){function g(t,e){var o=e.split(".");2==o.length&&(t=t[o[0]],e=o[1]),t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}}(p=t.createElement("script")).type="text/javascript",p.crossOrigin="anonymous",p.async=!0,p.src=s.api_host.replace(".i.posthog.com","-assets.i.posthog.com")+"/static/array.js",(r=t.getElementsByTagName("script")[0]).parentNode.insertBefore(p,r);var u=e;for(void 0!==a?u=e[a]=[]:a="posthog",u.people=u.people||[],u.toString=function(t){var e="posthog";return"posthog"!==a&&(e+="."+a),t||(e+=" (stub)"),e},u.people.toString=function(){return u.toString(1)+".people (stub)"},o="init capture register register_once register_for_session unregister unregister_for_session getFeatureFlag getFeatureFlagPayload isFeatureEnabled reloadFeatureFlags updateEarlyAccessFeatureEnrollment getEarlyAccessFeatures on onFeatureFlags onSessionId getSurveys getActiveMatchingSurveys renderSurvey canRenderSurvey getNextSurveyStep identify setPersonProperties group resetGroups setPersonPropertiesForFlags resetPersonPropertiesForFlags setGroupPropertiesForFlags resetGroupPropertiesForFlags reset get_distinct_id getGroups get_session_id get_session_replay_url alias set_config startSessionRecording stopSessionRecording sessionRecordingStarted captureException loadToolbar get_property getSessionProperty createPersonProfile opt_in_capturing opt_out_capturing has_opted_in_capturing has_opted_out_capturing clear_opt_in_out_capturing debug".split(" "),n=0;n<o.length;n++)g(u,o[n]);e._i.push([i,s,a])},e.__SV=1)}(document,window.posthog||[]);

  window.posthog.init(KEY, {
    api_host: HOST,
    cookieless_mode: 'always',
    autocapture: false,
    capture_pageview: true,
    capture_pageleave: true,
    disable_session_recording: true,
    disable_surveys: true,
    capture_dead_clicks: false,
    capture_performance: false,
    person_profiles: 'identified_only',
    respect_dnt: true,
    /* keeps site data apart from app data: only web events, always tagged */
    before_send: function (e) {
      if (!e || !(e.event === '$pageview' || e.event === '$pageleave' || String(e.event).indexOf('site_') === 0 || String(e.event).indexOf('quiz_') === 0)) return null;
      e.properties = e.properties || {};
      e.properties.source = 'web';
      return e;
    }
  });

  document.addEventListener('click', function (ev) {
    var a = ev.target && ev.target.closest ? ev.target.closest('a[href*="apps.apple.com"]') : null;
    if (!a || !window.posthog) return;
    var lm = a.closest('header, nav, footer, section, aside, article, main');
    var img = a.querySelector('img');
    var label = (a.getAttribute('aria-label') || a.textContent || (img && img.getAttribute('alt')) || '').replace(/\s+/g, ' ').trim().slice(0, 80);
    window.posthog.capture('site_app_store_click', {
      page: window.location.pathname,
      position: lm ? (lm.id || String(lm.className || '').split(' ')[0] || lm.tagName.toLowerCase()) : 'body',
      link_kind: String(a.className || '').split(' ')[0] || 'link',
      link_label: label
    }, { transport: 'sendBeacon', send_instantly: true });
  }, true);
}());
