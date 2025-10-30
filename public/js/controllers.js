angular.module('AnalyticsApp')
  .controller('MainCtrl', function($scope, $interval, ApiService) {
    const vm = this;
    vm.metrics = [];
    vm.raw = {};
    vm.lastFetch = null;
    vm.lastWasCached = false;
    vm.autoInterval = 0;
    let intervalPromise = null;

    vm.loadMetrics = function() {
      ApiService.getMetrics().then(res => {
        vm.raw = res.data;
        vm.metrics = res.data.data || [];
        vm.lastFetch = new Date().toLocaleTimeString();
        vm.lastWasCached = !!res.data.cached;
      }).catch(err => {
        vm.raw = { error: true, details: err };
      });
    };

    vm.addRandom = function() {
      const names = ['visits','clicks','errors','signups'];
      const name = names[Math.floor(Math.random()*names.length)];
      const value = Math.floor(Math.random()*10)+1;
      ApiService.postMetric({ name, value }).then(() => {
        vm.loadMetrics();
      });
    };

    $scope.$watch(() => vm.autoInterval, (nv, ov) => {
      if (intervalPromise) { $interval.cancel(intervalPromise); intervalPromise = null; }
      if (nv > 0) {
        intervalPromise = $interval(vm.loadMetrics, nv * 1000);
      }
    });

    // initial load
    vm.loadMetrics();
  });
