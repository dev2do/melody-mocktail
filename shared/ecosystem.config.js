module.exports = {
  apps: [{
    name: "melodyfe",
    script: "npm",
    args: "start",
    cwd: "/root/melodymocktail_fe/current",  // always points to latest build
    instances: 1,            // run only one process
    exec_mode: "fork",       // single process (default)
    autorestart: true,
    watch: false,
    max_memory_restart: "500M",
    env: {
      NODE_ENV: "production"
    }
  }]
}
