// AstraOS repository Worker.
// Static files live in ./public and are served through the ASSETS binding.
export default {
  async fetch(request, env) {
    return env.ASSETS.fetch(request);
  },
};
