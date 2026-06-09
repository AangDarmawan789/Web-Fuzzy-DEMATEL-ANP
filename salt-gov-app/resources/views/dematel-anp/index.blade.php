@extends('layouts.app')

@section('content')
<div class="space-y-8">
    
    <!-- Executive Dashboard View -->
    <div x-show="currentView === 'dashboard'" x-transition:enter="transition ease-out duration-300" x-transition:enter-start="opacity-0 transform translate-y-4" x-transition:enter-end="opacity-100 transform translate-y-0" class="space-y-8">
        <!-- Top Metrics -->
        @include('components.dashboard-metrics')

        <div class="grid grid-cols-1 xl:grid-cols-2 gap-8">
            <div class="space-y-8">
                @include('components.results-table')
            </div>

            <!-- Charts -->
            <div>
                @include('components.causal-map')
            </div>
        </div>
    </div>

    <!-- Expert Opinions View -->
    <div x-show="currentView === 'experts'" x-cloak x-transition:enter="transition ease-out duration-300" x-transition:enter-start="opacity-0 transform translate-y-4" x-transition:enter-end="opacity-100 transform translate-y-0" class="space-y-8">
        @include('components.matrix-input')
    </div>

</div>
@endsection

@push('scripts')
<script src="{{ asset('js/dematel-anp.js') }}"></script>
@endpush
